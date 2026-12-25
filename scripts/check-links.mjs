#!/usr/bin/env node
// Usage: node scripts/check-links.mjs <TASK-ID> [--base <dir>]   (or: npm run check-links -- LEX-01)
// Opens the source links in one submission and says which are dead, blocked or weak.
// This needs the network, so it is separate from the evals and CI does not require it.
// "ok" means the page opened. It does not mean the page supports the claim: a human still reads it.
//
// Exit code: 0 nothing dead, 1 at least one dead link, 2 the submission could not be read.
//
// Submissions are untrusted. Requests go through safe-get.mjs, and nothing from a submission or a
// website is printed except addresses the URL parser has encoded.

import { lstat, readFile } from 'node:fs/promises';
import { lookup } from 'node:dns/promises';
import { setMaxListeners } from 'node:events';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { safeGet } from './safe-get.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const HOST_GAP_MS = 1000; // house rule: one request per second per site
const HOSTS_AT_ONCE = 20;
const TIME_LIMIT_MS = 5 * 60 * 1000;
const MAX_REDIRECTS = 5;
const MAX_LINKS = 500;
const MAX_URL_LENGTH = 2000;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ROBOTS_MAX_BYTES = 500 * 1024; // the size RFC 9309 asks crawlers to read
const ROBOTS_NAME = 'link-checker';

// ---- Finding the links ----

// Markdown links, <autolinks>, reference definitions and bare links, outside code.
// One level of brackets is allowed inside a link, because Wikipedia uses them.
const DOC_LINK = /https?:\/\/(?:[^\s()<>[\]"`|\\]|\([^\s()<>[\]"`|\\]*\))+/gi;

function docLinks(text) {
  const links = [];
  let inCode = false;
  text.split('\n').forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) inCode = !inCode;
    else if (!inCode) {
      for (const [found] of line.replace(/`[^`]*`/g, ' ').matchAll(DOC_LINK)) {
        const url = found.length > MAX_URL_LENGTH ? found : found.replace(/[.,;:!?*']+$/, '');
        links.push({ url, where: `line ${i + 1}`, cites: true });
      }
    }
  });
  return links;
}

// Every kind of eval, the file it reads and the links in it. `cites` is true when the link is there to
// back up a claim, which is when a bare home page is a weak source. An org's own `website` is not that.
const KINDS = {
  'sourced-table': {
    file: () => 'rows.json',
    links: (task, rows) => rows.flatMap((r, i) => (task.table.urlFields ?? []).filter((f) => r?.[f])
      .map((f) => ({ url: r[f], where: `row ${i + 1} ${f}`, cites: f === 'sourceUrl' }))),
  },
  lexicon: {
    file: () => 'entries.json',
    links: (task, entries) => entries.flatMap((e, i) => (Array.isArray(e?.sources) ? e.sources : [])
      .map((s, j) => ({ url: s?.url, where: `entry ${i + 1} source ${j + 1}`, cites: true }))),
  },
  media: {
    file: () => 'media.json',
    links: (task, items) => items.flatMap((m, i) => [
      ...(/^https?:/i.test(m?.file) ? [{ url: m.file, where: `item ${i + 1} file`, cites: false }] : []),
      ...(Array.isArray(m?.sources) ? m.sources : []).map((url, j) => ({ url, where: `item ${i + 1} source ${j + 1}`, cites: true })),
    ]),
  },
  doc: { file: (task) => task.doc.file, links: (task, text) => docLinks(text) },
};

// Returns [{ url, where, cites }]. Chapters and reports have no sources to check
// (CT-07's report is a list of links that are meant to be broken).
export async function collectLinks(task, base = root) {
  const kind = KINDS[task.eval];
  if (!kind) return [];
  const name = `submissions/${task.id}/${kind.file(task)}`;
  const file = path.join(base, name);
  const info = await lstat(file).catch(() => null);
  if (!info?.isFile()) throw new Error(`${name}: file not found`);
  if (info.size > MAX_FILE_BYTES) throw new Error(`${name}: too big to check`);
  const text = await readFile(file, 'utf8');
  if (task.eval === 'doc') return kind.links(task, text);
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`${name}: not valid JSON`); // the parser's own message quotes the file
  }
  if (!Array.isArray(data)) throw new Error(`${name}: must be a JSON array`);
  return kind.links(task, data);
}

// ---- Judging a link without opening it ----

// Returns { url } ready to request, or { refused } with the reason we won't.
function parseLink(value, from) {
  if (typeof value !== 'string' || value.length > MAX_URL_LENGTH || !URL.canParse(value, from)) return { refused: 'not a usable link' };
  const url = new URL(value, from);
  if (url.protocol !== 'https:') return { refused: 'not an https link' };
  if (url.username || url.password) return { refused: 'has a user name or password in it' };
  if (url.port) return { refused: 'uses an unusual port' };
  url.hash = '';
  url.hostname = url.hostname.replace(/\.$/, '');
  return { url };
}

const SEARCH = 'search results page, not a source';
const REDIRECT = 'news or search redirect, link to the article itself';
const GOOGLE = /^(news\.)?google(\.[a-z]{2,3}){1,2}$/;
// [host without www, path and query, reason]. First match wins.
const WEAK = [
  [GOOGLE, /^\/url\?/, REDIRECT],
  [/^news\.google\.com$/, /^\/(rss\/)?(articles|read)\//, REDIRECT],
  [/^vertexaisearch\.cloud\.google\.com$/, /^\/grounding-api-redirect\//, REDIRECT],
  [/^bing\.com$/, /^\/(news\/apiclick|ck\/)/, REDIRECT],
  [/^r\.search\.yahoo\.com$/, /^/, REDIRECT],
  [/^duckduckgo\.com$/, /^\/l\//, REDIRECT],
  [GOOGLE, /^\/search\b/, SEARCH],
  [/^scholar\.google(\.[a-z]{2,3}){1,2}$/, /^\/scholar\b/, SEARCH],
  [/^bing\.com$/, /^\/([a-z]+\/)?search\b/, SEARCH],
  [/^duckduckgo\.com$/, /[?&]q=/, SEARCH],
  [/^([a-z]+\.)*search\.yahoo\.com$/, /^/, SEARCH],
  [/^(search\.brave|ecosia|startpage|baidu|yandex)\.(com|org|ru)$/, /^\/(search|news|do|sp|s)\b/, SEARCH],
  [/^youtube\.com$/, /^\/results\b/, SEARCH],
];

function searchOrRedirect(url) {
  const host = url.hostname.replace(/^www\./, '');
  return WEAK.find(([h, p]) => h.test(host) && p.test(url.pathname + url.search))?.[2];
}

const isHomePage = (url) => !url.search && /^\/((en|fr)(-ca)?\/?)?((index|home|default)\.[a-z]+)?$/i.test(url.pathname);

// ---- robots.txt (RFC 9309) ----

// Plain string matching, because the patterns come from strangers and a regex could be made to hang.
function robotsPatternMatches(pattern, target) {
  const toEnd = pattern.endsWith('$');
  const [first, ...rest] = (toEnd ? pattern.slice(0, -1) : pattern).split('*');
  if (!target.startsWith(first)) return false;
  let at = first.length;
  const last = toEnd ? rest.pop() : undefined;
  for (const part of rest) {
    const found = target.indexOf(part, at);
    if (found < 0) return false;
    at = found + part.length;
  }
  if (!toEnd) return true;
  return last === undefined ? at === target.length : target.endsWith(last) && target.length - last.length >= at;
}

// Returns a function that says whether a path is open to us. The longest matching rule wins, ties allow.
export function readRobots(text) {
  const groups = new Map([[ROBOTS_NAME, []], ['*', []]]);
  const named = new Set();
  let current = [];
  let readingNames = false;
  for (const line of text.split(/\r?\n|\r/)) {
    const [rule] = line.split('#');
    const colon = rule.indexOf(':');
    if (colon < 0) continue;
    const key = rule.slice(0, colon).trim().toLowerCase();
    const value = rule.slice(colon + 1).trim();
    if (key === 'user-agent') {
      if (!readingNames) current = [];
      readingNames = true;
      current.push(value.toLowerCase());
      named.add(value.toLowerCase());
    } else if (key === 'allow' || key === 'disallow') {
      readingNames = false;
      if (value) for (const name of current) groups.get(name)?.push({ allow: key === 'allow', value });
    }
  }
  const rules = groups.get(named.has(ROBOTS_NAME) ? ROBOTS_NAME : '*');
  return (target) => {
    let best = { allow: true, value: '' };
    for (const r of rules) {
      const longer = r.value.length - best.value.length;
      if ((longer > 0 || (longer === 0 && r.allow)) && robotsPatternMatches(r.value, target)) best = r;
    }
    return best.allow;
  };
}

// ---- Opening the links ----

const domainLookupWorks = () => lookup('example.com').then(() => true, () => false);

function describeError(code) {
  if (code === 'ADDRESS_NOT_PUBLIC') return 'points to a private or reserved address';
  if (code === 'ETIMEDOUT') return 'timed out';
  if (/CERT|TLS|SSL|SIGN|ISSUER|EPROTO/.test(code)) return 'secure connection (TLS) problem';
  if (/^(EAI_|ENOTFOUND)/.test(code)) return 'domain lookup is not working here';
  return 'connection failed';
}

const REFUSALS = { 401: 'needs a login', 403: 'blocked our request', 429: 'asked us to slow down' };

// links: [{ url, where, cites }]. Returns one { state, reason, link, where } per different link,
// where state is ok, dead, unchecked or weak. Never rejects: what can't be opened is "unchecked".
export async function checkLinks(links, {
  get = safeGet, gapMs = HOST_GAP_MS, timeLimitMs = TIME_LIMIT_MS, dnsWorks = domainLookupWorks,
} = {}) {
  const signal = AbortSignal.timeout(timeLimitMs);
  setMaxListeners(0, signal);

  // Each host has a chain of turns, and a turn starts at least gapMs after the one before it.
  const turns = new Map();
  function waitForTurn(host) {
    const turn = (turns.get(host) ?? Promise.resolve(-Infinity)).then(async (last) => {
      for (let wait = gapMs; (wait = last + gapMs - performance.now()) > 0;) await sleep(Math.ceil(wait), undefined, { signal });
      signal.throwIfAborted();
      return performance.now();
    });
    turns.set(host, turn);
    return turn;
  }

  // Follows redirects, checking every hop. Returns { reply, url } or { refused }.
  async function open(start, { beforeEach = async () => null, maxBytes } = {}) {
    let url = start;
    for (let hops = 0; hops <= MAX_REDIRECTS; hops++) {
      const refused = await beforeEach(url);
      if (refused) return { refused };
      await waitForTurn(url.hostname);
      const reply = await get(url, { signal, maxBytes });
      if (reply.status < 300 || reply.status > 399 || !reply.location) return { reply, url };
      const next = parseLink(reply.location, url);
      if (next.refused) return { refused: `redirects somewhere we won't go: ${next.refused}` };
      url = next.url;
    }
    return { refused: 'redirects too many times' };
  }

  const robots = new Map();
  async function robotsRefusal(url) {
    if (!robots.has(url.hostname)) {
      robots.set(url.hostname, open(new URL('/robots.txt', url), { maxBytes: ROBOTS_MAX_BYTES }).then(({ reply }) => {
        if (reply?.status >= 500) return () => false; // RFC 9309: a broken robots.txt means stay out
        return readRobots(reply?.status < 300 ? reply.body : '');
      }));
    }
    const allows = await robots.get(url.hostname);
    return allows(url.pathname + url.search) ? null : 'the site asks automated tools not to open it';
  }

  let dnsAnswer;
  async function openPage(start) {
    try {
      const { refused, reply, url } = await open(start, { beforeEach: robotsRefusal });
      if (refused) return { state: 'unchecked', reason: refused };
      const { status } = reply;
      if (status === 404 || status === 410) return { state: 'dead', reason: `${status}, page is gone` };
      if (status < 200 || status > 299) return { state: 'unchecked', reason: `${status}, ${REFUSALS[status] ?? 'no page came back'}` };
      if (isHomePage(url) && !isHomePage(start)) return { state: 'weak', reason: 'redirects to a home page, the original may be gone' };
      return { state: 'ok', reason: `${status}` };
    } catch (err) {
      if (signal.aborted) return { state: 'unchecked', reason: 'ran out of time' };
      const code = String(err?.code ?? '');
      // Offline machines give the same error for every domain, so make sure lookups work at all.
      if (code === 'ENOTFOUND' && await (dnsAnswer ??= dnsWorks())) return { state: 'dead', reason: 'domain does not resolve' };
      return { state: 'unchecked', reason: describeError(code) };
    }
  }

  async function check({ url, cites }) {
    const weak = searchOrRedirect(url);
    if (weak) return { state: 'weak', reason: weak };
    const result = await openPage(url);
    if (!cites || !isHomePage(url) || result.state === 'dead') return result;
    const note = result.state === 'ok' ? '' : ` (could not check it: ${result.reason})`;
    return { state: 'weak', reason: `home page, link to the page that says it${note}` };
  }

  const results = [];
  const byLink = new Map();
  for (const { url: raw, where, cites } of links) {
    const { url, refused } = parseLink(raw);
    const seen = url && byLink.get(url.href);
    if (seen) {
      seen.result.where.push(where);
      seen.cites ||= cites;
      continue;
    }
    const result = { link: url?.href ?? null, where: [where] };
    results.push(result);
    if (refused) Object.assign(result, { state: 'unchecked', reason: refused });
    else if (byLink.size >= MAX_LINKS) Object.assign(result, { state: 'unchecked', reason: `over the limit of ${MAX_LINKS} links` });
    else byLink.set(url.href, { url, cites, result });
  }

  // Hosts run side by side. Links on one host wait for each other.
  const byHost = new Map();
  for (const item of byLink.values()) byHost.set(item.url.hostname, [...(byHost.get(item.url.hostname) ?? []), item]);
  const queue = byHost.values();
  await Promise.all(Array.from({ length: HOSTS_AT_ONCE }, async () => {
    for (const items of queue) for (const item of items) Object.assign(item.result, await check(item));
  }));
  return results;
}

// ---- Reporting ----

const SECTIONS = [
  ['dead', 'Dead. Fix or remove these'],
  ['weak', 'Weak source. Link to the page that backs the claim'],
  ['unchecked', 'Could not check. Open these yourself'],
];

// Link text is the URL parser's output with the #fragment removed: plain ASCII, no spaces, so it can't
// carry terminal codes or a GitHub "::command" or "##[command]". Links that didn't parse aren't shown.
export function renderReport(taskId, results) {
  const count = (state) => results.filter((r) => r.state === state).length;
  const lines = [`${taskId}: ${results.length} link(s). ${count('ok')} ok, ${count('dead')} dead, ${count('unchecked')} could not check, ${count('weak')} weak source`];
  for (const [state, title] of SECTIONS) {
    const found = results.filter((r) => r.state === state);
    if (found.length) lines.push('', `${title}:`);
    for (const r of found) {
      const more = r.where.length > 3 ? ` and ${r.where.length - 3} more` : '';
      lines.push(`  - ${r.where.slice(0, 3).join(', ')}${more}: ${r.reason}${r.link ? `\n    ${r.link}` : ''}`);
    }
  }
  if (count('ok')) lines.push('', '"ok" means the page opened. Someone still has to read it and see the claim there.');
  return lines.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [taskId, flag, dir] = process.argv.slice(2);
  if (!taskId || (flag && (flag !== '--base' || !dir))) {
    console.error('usage: npm run check-links -- <TASK-ID> [--base <dir that holds submissions/>]');
    process.exit(2);
  }
  const { tasks } = JSON.parse(await readFile(path.join(root, 'tasks', 'tasks.json'), 'utf8'));
  const task = tasks.find((t) => t.id === taskId);
  if (!task) {
    console.error('that task is not on the board');
    process.exit(2);
  }
  try {
    const results = await checkLinks(await collectLinks(task, dir ? path.resolve(dir) : root));
    console.log(renderReport(taskId, results));
    process.exit(results.some((r) => r.state === 'dead') ? 1 : 0);
  } catch (err) {
    console.error(`${taskId}: ${err.message}`);
    process.exit(2);
  }
}
