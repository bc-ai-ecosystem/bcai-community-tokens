// Deterministic evals for Community Tokens submissions.
// Every check returns a list of human-readable problems. Empty list = pass.
// No network, no dependencies: the same result on a laptop, a local lab or CI.
// The clock matters in one place: an "accessed" date can't be in the future. Pass `now` to fix it.

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const HTTPS = /^https:\/\/[^\s]+$/;
const EM_DASH = /—/;
const LEXICON_STATUS = new Set(['stable', 'evolving', 'contested', 'emerging', 'deprecated']);

const words = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;
const norm = (s) => String(s ?? '').trim().toLowerCase();
const isText = (v) => typeof v === 'string' && v.trim().length > 0;

// Says what is wrong with a date, or null. Date parsing alone can roll 02-30 over to March.
function dateProblem(value, latest) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return 'must be YYYY-MM-DD';
  const day = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== value) return 'is not a real calendar date';
  if (latest && value > latest) return 'is in the future (use the day you opened the page)';
  return null;
}

// The date in the time zone furthest ahead of UTC, so nobody is failed for living east of the CI runner.
const FURTHEST_AHEAD_HOURS = 14;
const latestToday = (now) => new Date(now.getTime() + FURTHEST_AHEAD_HOURS * 3600 * 1000).toISOString().slice(0, 10);

export function checkLexicon(task, entries, { now = new Date() } = {}) {
  const problems = [];
  const today = latestToday(now);
  if (!Array.isArray(entries)) return ['entries.json must be a JSON array'];
  const wanted = new Map(task.terms.map((t) => [norm(t), t]));
  const seenTerms = new Set();
  const seenIds = new Set();

  entries.forEach((e, i) => {
    const at = `entry ${i + 1} (${e?.term ?? 'no term'})`;
    if (!e || typeof e !== 'object') return problems.push(`${at}: not an object`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id ?? '')) problems.push(`${at}: id must be a kebab-case slug`);
    if (seenIds.has(e.id)) problems.push(`${at}: duplicate id ${e.id}`);
    seenIds.add(e.id);

    const key = norm(e.term);
    if (!wanted.has(key)) problems.push(`${at}: "${e.term}" is not on this task's term list`);
    if (seenTerms.has(key)) problems.push(`${at}: term appears twice`);
    seenTerms.add(key);

    if (e.collection !== task.collection) problems.push(`${at}: collection must be "${task.collection}"`);
    const n = words(e.definitionPlain);
    if (n < 12 || n > 60) problems.push(`${at}: definitionPlain is ${n} words, needs 12 to 60`);
    if (!isText(e.whyItMatters)) problems.push(`${at}: whyItMatters is missing`);
    if (!LEXICON_STATUS.has(e.status)) problems.push(`${at}: status must be one of ${[...LEXICON_STATUS].join(', ')}`);
    if (e.editorialState !== 'draft') problems.push(`${at}: editorialState must be "draft" (humans approve, not agents)`);
    if (e.status === 'contested' && !(Array.isArray(e.competingDefinitions) && e.competingDefinitions.length)) {
      problems.push(`${at}: contested terms need competingDefinitions`);
    }
    if (!Array.isArray(e.sources) || e.sources.length === 0) {
      problems.push(`${at}: needs at least one source`);
    } else {
      e.sources.forEach((s, j) => {
        if (!isText(s?.title)) problems.push(`${at}: source ${j + 1} needs a title`);
        if (!HTTPS.test(s?.url ?? '')) problems.push(`${at}: source ${j + 1} needs an https url`);
        const badDate = dateProblem(s?.accessed, today);
        if (badDate) problems.push(`${at}: source ${j + 1} accessed ${badDate}`);
      });
    }
    for (const field of ['definitionPlain', 'whyItMatters', 'example']) {
      if (EM_DASH.test(e[field] ?? '')) problems.push(`${at}: ${field} uses an em dash (house style says no)`);
    }
  });

  for (const [key, original] of wanted) {
    if (!seenTerms.has(key)) problems.push(`missing term: ${original}`);
  }
  return problems;
}

export function checkSourcedTable(task, rows, { now = new Date() } = {}) {
  const spec = task.table;
  const today = latestToday(now);
  const problems = [];
  if (!Array.isArray(rows)) return ['rows.json must be a JSON array'];
  if (rows.length < spec.minRows) problems.push(`needs at least ${spec.minRows} rows, found ${rows.length}`);
  const seen = new Set();
  rows.forEach((r, i) => {
    const at = `row ${i + 1}`;
    for (const f of spec.required) if (!isText(String(r?.[f] ?? ''))) problems.push(`${at}: ${f} is missing`);
    for (const f of spec.urlFields ?? []) if (r?.[f] && !(typeof r[f] === 'string' && HTTPS.test(r[f]))) problems.push(`${at}: ${f} must be an https url`);
    for (const f of spec.dateFields ?? []) {
      // Only "accessed" has to be in the past. Event dates and closing dates can be ahead.
      const badDate = r?.[f] ? dateProblem(r[f], f === 'accessed' ? today : null) : null;
      if (badDate) problems.push(`${at}: ${f} ${badDate}`);
    }
    for (const [f, allowed] of Object.entries(spec.enums ?? {})) {
      if (r?.[f] && !allowed.includes(r[f])) problems.push(`${at}: ${f} must be one of ${allowed.join(', ')}`);
    }
    for (const [f, [lo, hi]] of Object.entries(spec.wordRanges ?? {})) {
      const n = words(r?.[f]);
      if (r?.[f] && (n < lo || n > hi)) problems.push(`${at}: ${f} is ${n} words, needs ${lo} to ${hi}`);
    }
    for (const [f, [lo, hi]] of Object.entries(spec.charRanges ?? {})) {
      const n = String(r?.[f] ?? '').length;
      if (r?.[f] && (n < lo || n > hi)) problems.push(`${at}: ${f} is ${n} characters, needs ${lo} to ${hi}`);
    }
    for (const [f, v] of Object.entries(r ?? {})) {
      if (typeof v === 'string' && EM_DASH.test(v)) problems.push(`${at}: ${f} uses an em dash (house style says no)`);
    }
    // One link per row, unless the task says which fields make a row unique (several tiers can share one prospectus).
    const key = (spec.uniqueBy ?? spec.urlFields ?? []).map((f) => (spec.uniqueBy ? norm(r?.[f]) : r?.[f])).join('|');
    if (key && seen.has(key)) problems.push(`${at}: duplicate ${spec.uniqueBy ? spec.uniqueBy.join(' and ') : 'source'} ${key}`);
    seen.add(key);
  });
  return problems;
}

const toSeconds = (ts) => {
  if (!/^\d{1,2}(:\d{2}){1,2}$/.test(ts ?? '')) return NaN;
  return ts.split(':').reduce((acc, part) => acc * 60 + Number(part), 0);
};

export function checkChapters(task, chapters) {
  const problems = [];
  if (!chapters || typeof chapters !== 'object' || Array.isArray(chapters)) {
    return ['chapters.json must be an object keyed by YouTube video id'];
  }
  for (const id of task.videos) {
    const list = chapters[id];
    if (!Array.isArray(list) || list.length < 3) {
      problems.push(`${id}: needs at least 3 chapters`);
      continue;
    }
    let last = -1;
    list.forEach((c, i) => {
      const s = toSeconds(c?.start);
      if (Number.isNaN(s)) problems.push(`${id} chapter ${i + 1}: start must look like 0:00 or 1:02:03`);
      if (i === 0 && s !== 0) problems.push(`${id}: first chapter must start at 0:00`);
      if (s <= last) problems.push(`${id} chapter ${i + 1}: times must go up`);
      last = s;
      if (!isText(c?.title) || c.title.length > 60) problems.push(`${id} chapter ${i + 1}: title needs 1 to 60 characters`);
    });
  }
  for (const id of Object.keys(chapters)) {
    if (!task.videos.includes(id)) problems.push(`${id}: not one of this task's videos`);
  }
  return problems;
}

export function checkDoc(task, text) {
  const spec = task.doc;
  const problems = [];
  if (typeof text !== 'string' || !text.trim()) return [`${spec.file} is empty`];
  const headings = [...text.matchAll(/^#{1,3}\s+(.+?)\s*$/gm)].map((m) => norm(m[1]));
  for (const h of spec.requiredHeadings) if (!headings.includes(norm(h))) problems.push(`missing heading: ${h}`);
  const n = words(text.replace(/[#*_>`-]/g, ' '));
  if (n < spec.minWords || n > spec.maxWords) problems.push(`${n} words, needs ${spec.minWords} to ${spec.maxWords}`);
  const links = [...text.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].length;
  if (links < spec.minLinks) problems.push(`${links} https links, needs at least ${spec.minLinks}`);
  if (EM_DASH.test(text)) problems.push('uses an em dash (house style says no)');
  return problems;
}

export function checkReport(task, report) {
  if (!report || typeof report !== 'object' || Array.isArray(report)) return ['report.json must be a JSON object'];
  return task.report.required.filter((f) => report[f] === undefined || report[f] === '').map((f) => `report.${f} is missing`);
}

// Scope check for a pull request: task PRs may only touch their own submission folder,
// and must carry the disclosure block. This is what stops a task PR from editing
// the evals, the rules or the board.
export const DISCLOSURE_FIELDS = ['Task', 'Model'];

export function parseDisclosure(body) {
  const out = {};
  for (const line of String(body ?? '').split(/\r?\n/)) {
    const m = line.match(/^\s*[-*]?\s*\**(Task|Model|Ran on|Tokens|I read every line)[^:]*\**:\s*(.+?)\s*$/i);
    if (m) {
      const key = DISCLOSURE_FIELDS.find((f) => f.toLowerCase() === m[1].toLowerCase()) ?? m[1];
      out[key] = m[2].replace(/^\*+|\*+$/g, '').trim();
    }
  }
  return out;
}

export function checkPullRequest({ body, changedFiles, taskIds }) {
  const problems = [];
  const d = parseDisclosure(body);
  for (const f of DISCLOSURE_FIELDS) if (!d[f]) problems.push(`PR description is missing "${f}:"`);
  const task = d.Task?.match(/[A-Z]{2,4}-\d{2}/)?.[0];
  if (d.Task && !task) problems.push('Task: must name a task id like LEX-01 or CT-03');
  if (task && !taskIds.includes(task)) problems.push(`Task ${task} is not on the board`);
  if (task) {
    const outside = changedFiles.filter((f) => !f.startsWith(`submissions/${task}/`));
    if (outside.length) problems.push(`task PRs may only change submissions/${task}/, this one also touches: ${outside.join(', ')}`);
  }
  return { task, disclosure: d, problems };
}

// Creative track. media.json is an array of items, one per file. Files live in the
// submission folder (small ones) or at an https link (big ones). The checks enforce
// house rules a machine can see: right kind and size, credits, a transcript for audio,
// alt text for images, no regenerated real faces and no cloned voices.
export const MEDIA_KINDS = new Set(['image', 'video', 'audio']);
export const MEDIA_PEOPLE = new Set(['none', 'real-photo-untouched']);
export const MEDIA_VOICE = new Set(['none', 'stock', 'own']);
export const MEDIA_MAX_BYTES = 10 * 1024 * 1024;

export function checkMedia(task, items, { localFiles = new Map() } = {}) {
  const spec = task.media;
  const problems = [];
  if (!Array.isArray(items)) return ['media.json must be a JSON array'];
  if (items.length < spec.minItems) problems.push(`needs at least ${spec.minItems} items, found ${items.length}`);
  const seenFiles = new Set();
  const seenKeys = new Set();
  items.forEach((m, i) => {
    const at = `item ${i + 1} (${m?.title ?? 'no title'})`;
    if (!m || typeof m !== 'object') return problems.push(`${at}: not an object`);
    if (!isText(m.title)) problems.push(`${at}: title is missing`);
    if (!spec.kinds.includes(m.kind)) problems.push(`${at}: kind must be ${spec.kinds.join(' or ')}`);
    if (!isText(m.tool)) problems.push(`${at}: tool is missing (which app or model made it)`);
    if (m.license !== 'CC BY 4.0') problems.push(`${at}: license must be "CC BY 4.0" so BC + AI can use it with credit`);
    if (!MEDIA_PEOPLE.has(m.people)) {
      problems.push(`${at}: people must be "none" or "real-photo-untouched" (never AI-generated or AI-redrawn real faces)`);
    }
    if (m.kind === 'audio' || m.kind === 'video') {
      if (!MEDIA_VOICE.has(m.voice)) problems.push(`${at}: voice must be "none", "stock" or "own" (no cloned voices)`);
    }

    if (!isText(m.file)) {
      problems.push(`${at}: file is missing`);
    } else if (HTTPS.test(m.file)) {
      // hosted file: fine, a reviewer opens it
    } else if (m.file.includes('/') || m.file.includes('..')) {
      problems.push(`${at}: file must be a plain file name in this folder or an https link`);
    } else if (!localFiles.has(m.file)) {
      problems.push(`${at}: file ${m.file} is not in the submission folder`);
    } else if (localFiles.get(m.file) > MEDIA_MAX_BYTES) {
      problems.push(`${at}: ${m.file} is over 10 MB. Host it (Drive, Dropbox, YouTube unlisted) and link it instead`);
    }
    if (seenFiles.has(m.file)) problems.push(`${at}: same file listed twice`);
    seenFiles.add(m.file);

    if (spec.sizes && m.kind !== 'audio' && !spec.sizes.includes(m.size)) {
      problems.push(`${at}: size must be one of ${spec.sizes.join(', ')} (width x height, like 1080x1920)`);
    }
    if (spec.seconds && m.kind !== 'image') {
      const [lo, hi] = spec.seconds;
      if (typeof m.seconds !== 'number' || m.seconds < lo || m.seconds > hi) problems.push(`${at}: seconds must be a number from ${lo} to ${hi}`);
    }
    if (m.kind === 'image' && words(m.alt) < 8) problems.push(`${at}: alt needs a real description, 8 words or more`);
    if (m.kind === 'audio' && !isText(m.transcript)) problems.push(`${at}: transcript is missing (write "instrumental" if there are no words)`);
    if (m.kind === 'video' && !isText(m.captions)) problems.push(`${at}: captions is missing (a caption file name, or "no speech")`);

    if (spec.sources === 'required') {
      if (!Array.isArray(m.sources) || !m.sources.length || !m.sources.every((s) => HTTPS.test(s ?? ''))) {
        problems.push(`${at}: sources must list the https link of every real image, poster or recording you started from`);
      }
    }
    if (spec.keyField) {
      const key = m[spec.keyField];
      if (!spec.keys.includes(key)) problems.push(`${at}: ${spec.keyField} must be one of this task's list`);
      if (seenKeys.has(key)) problems.push(`${at}: ${spec.keyField} ${key} appears twice`);
      seenKeys.add(key);
    }
    for (const [f, v] of Object.entries(m)) {
      if (typeof v === 'string' && EM_DASH.test(v)) problems.push(`${at}: ${f} uses an em dash (house style says no)`);
    }
  });
  if (spec.keyField && spec.coverAll) {
    for (const k of spec.keys) if (!seenKeys.has(k)) problems.push(`missing ${spec.keyField}: ${k}`);
  }
  return problems;
}
