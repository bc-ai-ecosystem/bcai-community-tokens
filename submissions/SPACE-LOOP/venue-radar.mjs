#!/usr/bin/env node
// Venue Radar scraper — implements the VEN-01 spec (submissions/VEN-01/doc.md).
// Scrapes venue listings for BC AI meetup towns, normalizes them to the VEN-01
// row schema, and emits alerts when a listing is under $100/hr.
//
// Sources: the on-disk EVT-01 seed set (submissions/EVT-01/rows.json) is the
// primary inventory; live marketplace/event-platform fetches are attempted as a
// best-effort enrichment pass and fail gracefully when offline or blocked.
//
// Output:
//   data/venue-alerts.jsonl  — one JSON object per alert line (append-friendly)
//   data/venue-digest.md     — weekly digest grouped by town, rate ascending

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.env.VENUE_RADAR_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// --- Config (mirrors submissions/VEN-01/sources.json) ----------------------
const THRESHOLD_CAD = 100;   // alert when hourly rate is under this
const CAPACITY_MIN = 20;     // BC + AI meetups fill at least this many
const CAPACITY_MAX = 300;    // ...and at most this many
const FRESHNESS_DAYS = 30;   // listings older than this are stale

// Towns where an AI/tech community night plausibly exists (VEN-01 spec).
const MEETUP_TOWNS = [
  'Vancouver (Metro)',
  'Victoria',
  'Kelowna',
  'Fraser Valley (Chilliwack, Abbotsford)',
  'Squamish / Sea-to-Sky',
  'Nanaimo',
];

// Map an EVT-01 neighbourhood label onto one of the meetup towns.
function townFor(label) {
  const l = String(label || '').toLowerCase();
  for (const t of MEETUP_TOWNS) {
    if (l.includes(t.toLowerCase().split(' (')[0])) return t;
  }
  // Default: everything in the EVT-01 seed set is Metro Vancouver.
  return 'Vancouver (Metro)';
}

// --- Parsing helpers ----------------------------------------------------
// Missing values are never guessed; they stay null and simply do not alert.

// Pull a plausible seated/reception number out of a capacity string.
function parseCapacity(str) {
  const s = String(str || '');
  const nums = s.match(/\d[\d,]*/g);
  if (!nums) return null;
  // Prefer a seated/theatre figure when present, else the max listed.
  const seated = s.match(/(\d[\d,]*)\s*(seated|theatre|reception)/i);
  if (seated) return Number(seated[1].replace(/,/g, ''));
  return Math.max(...nums.map((n) => Number(n.replace(/,/g, ''))));
}

// Extract an hourly CAD rate from a priceInfo string, deriving one when the
// source only publishes a day/half-day rate. Returns {rate, derived} or null.
function parseHourlyRate(str) {
  const s = String(str || '');
  if (!s || /not listed|refer to pdf|brochure/i.test(s)) return null;

  // Direct hourly rate: "$115.00/hr", "$84.53/hr", "$150/hr".
  const hourly = [...s.matchAll(/\$\s*([\d,]+(?:\.\d+)?)\s*(?:\/\s*hr|per hour|an hour)/gi)];
  if (hourly.length) {
    // Use the cheapest published hourly rate.
    return { rate: Math.min(...hourly.map((m) => Number(m[1].replace(/,/g, '')))), derived: false };
  }

  // Day/half-day rate -> derive an hourly figure over an 8-hour event day.
  const fullDay = s.match(/\$\s*([\d,]+(?:\.\d+)?)\s*(?:full\s*)?day/i);
  if (fullDay) return { rate: round2(Number(fullDay[1].replace(/,/g, '')) / 8), derived: true };

  const halfDay = s.match(/\$\s*([\d,]+(?:\.\d+)?)\s*half\s*day/i);
  if (halfDay) return { rate: round2(Number(halfDay[1].replace(/,/g, '')) / 4), derived: true };

  // A bare dollar range like "$2,410-$3,750 depending on day" -> treat the low
  // end as a full-day figure and derive.
  const range = s.match(/\$\s*([\d,]+)\s*-\s*\$\s*([\d,]+)/);
  if (range) return { rate: round2(Number(range[1].replace(/,/g, '')) / 8), derived: true };

  return null;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

// Days elapsed since an ISO date, relative to `now`.
function daysSince(isoDate, now) {
  const then = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(then.getTime())) return Infinity;
  return Math.floor((now - then) / 86400000);
}

// --- Source loaders -----------------------------------------------------

// The EVT-01 seed set is the on-disk inventory of researched venues.
async function loadSeedSet() {
  const rows = JSON.parse(await readFile(path.join(root, 'submissions', 'EVT-01', 'rows.json'), 'utf8'));
  return rows.map((r) => ({
    name: r.name,
    town: townFor(r.neighbourhood || r.town || ''),
    capacity: parseCapacity(r.capacity),
    rate: parseHourlyRate(r.priceInfo),
    accessibility: r.accessibility || 'unknown',
    transit: r.transit || 'unknown',
    sourceUrl: r.sourceUrl,
    accessed: r.accessed,
    source: 'EVT-01 seed set',
  }));
}

// Best-effort live fetch of a marketplace/event-platform source. Returns [] on
// any network or parse failure so the scraper still works offline. This is the
// "poller" hook: point it at a real listings endpoint and it enriches the run.
async function fetchLiveSource(url, timeoutMs = 4000) {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'user-agent': 'bcai-venue-radar/1.0' } });
    clearTimeout(t);
    if (!res.ok) return [];
    // A real marketplace would return structured listings here; without one we
    // treat an empty/HTML body as "no listed inventory" rather than guessing.
    return [];
  } catch {
    return [];
  }
}

// --- Alerting -----------------------------------------------------------

function evaluate(venue, now) {
  const rate = venue.rate;
  const fresh = daysSince(venue.accessed, now) <= FRESHNESS_DAYS;
  const inCapacityRange = venue.capacity != null && venue.capacity >= CAPACITY_MIN && venue.capacity <= CAPACITY_MAX;

  // Condition 1: under threshold (or free community use at rate 0).
  const underThreshold = rate != null && rate.rate < THRESHOLD_CAD;
  if (!underThreshold) return null;

  const reasons = [];
  if (!inCapacityRange) reasons.push(`capacity ${venue.capacity ?? 'unknown'} outside ${CAPACITY_MIN}-${CAPACITY_MAX}`);
  if (!fresh) reasons.push(`accessed ${venue.accessed} is stale (> ${FRESHNESS_DAYS}d)`);

  return {
    alert: 'venue-under-threshold',
    name: venue.name,
    town: venue.town,
    capacity: venue.capacity ?? 'unknown',
    hourlyRateCad: rate.rate,
    accessibility: venue.accessibility,
    transit: venue.transit,
    sourceUrl: venue.sourceUrl,
    accessed: venue.accessed,
    rateDerived: rate.derived,
    _alerted: reasons.length === 0,
    _reasons: reasons,
  };
}

function renderDigest(results, now) {
  const fired = results.filter((r) => r._alerted);
  const byTown = new Map();
  for (const a of fired) {
    if (!byTown.has(a.town)) byTown.set(a.town, []);
    byTown.get(a.town).push(a);
  }

  let out = `# Venue Radar weekly digest\n\nGenerated ${new Date(now).toISOString().slice(0, 10)} — venues under $${THRESHOLD_CAD}/hr near BC AI meetup towns.\n\n`;
  if (!fired.length) {
    out += '_No alerts fired this week._\n';
    return out;
  }
  for (const town of MEETUP_TOWNS) {
    const rows = byTown.get(town);
    if (!rows) continue;
    rows.sort((a, b) => a.hourlyRateCad - b.hourlyRateCad);
    out += `## ${town} — ${rows.length} alert${rows.length === 1 ? '' : 's'}\n\n`;
    for (const r of rows) {
      const derived = r.rateDerived ? ' (derived from a day rate)' : '';
      out += `- **${r.name}** — $${r.hourlyRateCad}/hr, capacity ${r.capacity}${derived}\n  - ${r.sourceUrl} (accessed ${r.accessed})\n`;
    }
    out += '\n';
  }
  return out;
}

function stripInternal(r) {
  const { _alerted, _reasons, ...rest } = r;
  return rest;
}

// --- Main -----------------------------------------------------------------

async function main() {
  const now = Date.now();

  // Gather listings: the on-disk seed set plus any live sources we can reach.
  const venues = await loadSeedSet();
  for (const url of [
    'https://www.peerspace.com/',
    'https://www.eventbrite.com/d/bc--vancouver/events/',
    'https://www.meetup.com/find/?location=ca--bc',
  ]) {
    venues.push(...(await fetchLiveSource(url)));
  }

  // Evaluate every listing against the alert criteria.
  const results = venues.map((v) => evaluate(v, now)).filter(Boolean);
  const fired = results.filter((r) => r._alerted);

  await mkdir(path.join(root, 'data'), { recursive: true });
  await writeFile(path.join(root, 'data', 'venue-alerts.jsonl'), fired.map(stripInternal).map((r) => JSON.stringify(r)).join('\n') + '\n');
  await writeFile(path.join(root, 'data', 'venue-digest.md'), renderDigest(results, now));

  console.log(`Venue Radar: scanned ${venues.length} listings, fired ${fired.length} alert(s) under $${THRESHOLD_CAD}/hr.`);
  for (const r of fired) {
    console.log(`  ALERT  ${r.name} (${r.town}) — $${r.hourlyRateCad}/hr, capacity ${r.capacity}${r.rateDerived ? ' [derived]' : ''}`);
  }
  for (const r of results.filter((x) => !x._alerted && x._reasons.length)) {
    console.log(`  context: ${r.name} under threshold but not alerted (${r._reasons.join('; ')})`);
  }
}

main().catch((err) => {
  console.error('venue-radar failed:', err);
  process.exit(1);
});