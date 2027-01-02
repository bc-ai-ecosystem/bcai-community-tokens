import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkLexicon, checkSourcedTable, checkChapters, checkPullRequest, parseDisclosure, checkDoc, checkMedia } from '../evals/checks.mjs';
import { runEval } from '../evals/run.mjs';
import { computeBoard, renderMarkdown } from '../scripts/leaderboard.mjs';
import { decideClaim, expiredClaims, readMarker } from '../scripts/claims.mjs';
import { renderIssue, issueLabels } from '../scripts/seed-board.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const board = JSON.parse(await readFile(path.join(root, 'tasks', 'tasks.json'), 'utf8'));
const task = (id) => board.tasks.find((t) => t.id === id);

const entry = (term, extra = {}) => ({
  id: term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  term,
  collection: 'Start Here',
  definitionPlain: 'A plain explanation of this idea in words a neighbour would use over coffee on a Tuesday.',
  whyItMatters: 'People argue past each other when they mean different things by it.',
  status: 'stable',
  editorialState: 'draft',
  sources: [{ title: 'NIST AI RMF glossary', url: 'https://airc.nist.gov/glossary/', accessed: '2026-12-10' }],
  ...extra,
});

const goodBody = ['Task: LEX-01', 'Model: claude-opus-5-5', 'Ran on: cloud', 'I read every line: yes'].join('\n');

test('task file is coherent', () => {
  const ids = board.tasks.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length, 'task ids are unique');
  const open = board.tasks.filter((t) => t.status !== 'done');
  assert.ok(open.length >= 10 && open.length <= 40, 'board stays focused: 10 to 40 open tasks');
  for (const t of board.tasks) {
    assert.ok(board.tiers[t.tier], `${t.id} has a known tier`);
    assert.ok(t.owner && t.why && t.done.length && t.notOk.length, `${t.id} has an owner, a why and a definition of done`);
  }
  for (const t of board.tasks.filter((x) => x.eval === 'lexicon')) assert.equal(t.terms.length, 20, `${t.id} has 20 terms`);
});

test('lexicon eval passes a complete draft batch and rejects junk', () => {
  const t = task('LEX-01');
  assert.deepEqual(checkLexicon(t, t.terms.map((term) => entry(term))), []);

  const junk = t.terms.slice(0, 19).map((term) => entry(term, { definitionPlain: 'AI stuff.' }));
  junk.push(entry('Blockchain'));
  junk[1].editorialState = 'approved';
  junk[2].definitionPlain = 'An idea — with an em dash that the house style does not allow in public copy at all.';
  junk[3].status = 'contested';
  junk[4].sources = [{ title: 'x', url: 'http://insecure.example', accessed: 'yesterday' }];
  const problems = checkLexicon(t, junk).join('\n');
  for (const expected of ['needs 12 to 60', 'not on this task', 'must be "draft"', 'em dash', 'competingDefinitions', 'https url', 'YYYY-MM-DD', 'missing term']) {
    assert.match(problems, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('sourced table eval checks rows, urls, dates and enums', () => {
  const t = task('CT-06');
  const row = (i) => ({
    program: `Program ${i}`, funder: 'A foundation', level: 'foundation', amountRange: '$5k-$25k', deadline: 'rolling',
    fit: 'Community AI education.', sourceUrl: `https://example.org/${i}`, accessed: '2026-12-10',
  });
  assert.deepEqual(checkSourcedTable(t, Array.from({ length: 12 }, (_, i) => row(i))), []);
  const bad = [row(1), { ...row(1) }, { ...row(2), level: 'vibes', accessed: 'Dec 10' }];
  const problems = checkSourcedTable(t, bad).join('\n');
  assert.match(problems, /at least 12/);
  assert.match(problems, /duplicate source/);
  assert.match(problems, /level must be one of/);
  assert.match(problems, /accessed must be YYYY-MM-DD/);
});

test('dates must be real days, and accessed dates cannot be in the future', () => {
  const now = new Date('2026-12-24T09:59:00Z');
  const event = (startDate, accessed) => checkSourcedTable(task('EVT-02'), [{ startDate, accessed }], { now }).filter((p) => /startDate|accessed/.test(p));
  const lexicon = (accessed) => checkLexicon(task('LEX-01'), [entry('AI system', { sources: [{ title: 'x', url: 'https://example.org/x', accessed }] })], { now }).filter((p) => /accessed/.test(p));

  assert.deepEqual(event('2027-06-01', '2026-12-24'), [], 'event dates may be ahead');
  assert.deepEqual(event('2028-02-29', '2024-02-29'), [], 'leap days are real');
  for (const bad of ['2026-99-99', '2026-02-30', '2026-02-29', '2026-04-31', '2026-00-10', '2026-01-00']) {
    assert.match(event(bad, '2026-12-24').join(), /startDate is not a real calendar date/, bad);
    assert.match(event('2027-06-01', bad).join(), /accessed is not a real calendar date/, bad);
    assert.match(lexicon(bad).join(), /source 1 accessed is not a real calendar date/, bad);
  }
  for (const bad of ['yesterday', ['2026-12-24'], 20261224]) {
    assert.match(event('2027-06-01', bad).join(), /accessed must be YYYY-MM-DD/);
    assert.match(lexicon(bad).join(), /accessed must be YYYY-MM-DD/);
  }

  // It is still the 24th everywhere at 09:59 UTC. A minute later the 25th starts in the first time zone.
  const later = new Date('2026-12-24T10:00:00Z');
  assert.match(event('2027-06-01', '2026-12-25').join(), /accessed is in the future/);
  assert.match(lexicon('2026-12-25').join(), /accessed is in the future/);
  assert.deepEqual(checkSourcedTable(task('EVT-02'), [{ accessed: '2026-12-25' }], { now: later }).filter((p) => /accessed/.test(p)), []);
});

test('chapters eval wants every video, ascending times and short titles', () => {
  const t = task('CT-03');
  const good = Object.fromEntries(t.videos.map((v) => [v, [
    { start: '0:00', title: 'Doors and welcome' },
    { start: '12:30', title: 'First talk' },
    { start: '1:05:00', title: 'Panel' },
  ]]));
  assert.deepEqual(checkChapters(t, good), []);
  const bad = { [t.videos[0]]: [{ start: '0:10', title: 'x' }, { start: '0:05', title: 'y' }, { start: 'later', title: '' }], nope: [] };
  const problems = checkChapters(t, bad).join('\n');
  assert.match(problems, /must start at 0:00/);
  assert.match(problems, /times must go up/);
  assert.match(problems, /not one of this task's videos/);
  assert.match(problems, new RegExp(`${t.videos[1]}: needs at least 3`));
});

test('PR check enforces disclosure and keeps task PRs inside their folder', () => {
  const taskIds = board.tasks.map((t) => t.id);
  assert.deepEqual(checkPullRequest({ body: goodBody, changedFiles: ['submissions/LEX-01/entries.json'], taskIds }).problems, []);

  const sneaky = checkPullRequest({
    body: goodBody,
    changedFiles: ['submissions/LEX-01/entries.json', 'evals/checks.mjs', 'LEADERBOARD.md'],
    taskIds,
  });
  assert.match(sneaky.problems.join('\n'), /may only change submissions\/LEX-01\//);

  const lazy = checkPullRequest({ body: 'Task: LEX-99\nRan on: my brain', changedFiles: [], taskIds });
  const text = lazy.problems.join('\n');
  assert.match(text, /missing "Model:"/);
  assert.match(text, /not on the board/);
  assert.deepEqual(checkPullRequest({ body: 'Task: LEX-01 (the start here batch)\nModel: qwen\nRan on: my laptop\nI read every line: no', changedFiles: ['submissions/LEX-01/entries.json'], taskIds }).problems, []);

  assert.equal(parseDisclosure('- **Model:** granite-3b')['Model'], 'granite-3b');
});

test('runEval reads a submission folder end to end', async () => {
  const base = await mkdtemp(path.join(tmpdir(), 'ct-'));
  await mkdir(path.join(base, 'submissions', 'LEX-01'), { recursive: true });
  await writeFile(path.join(base, 'submissions', 'LEX-01', 'entries.json'), JSON.stringify(task('LEX-01').terms.map((t) => entry(t))));
  assert.deepEqual(await runEval('LEX-01', { base }), []);
  assert.match((await runEval('LEX-01', { base, now: new Date('2026-12-01T00:00:00Z') })).join(), /accessed is in the future/);
  assert.match((await runEval('LEX-02', { base })).join(), /file not found/);
  assert.match((await runEval('NOPE-01', { base })).join(), /unknown task/);
});

test('leaderboard ranks merged work, credits each task once, ignores tokens and bots', () => {
  const pr = (n, author, body, mergedAt, labels = []) => ({ number: n, author, body, mergedAt, labels });
  const prs = [
    pr(1, 'sam', 'Task: CT-03\nModel: granite-3-3b\nRan on: local\nI read every line: yes', '2027-01-05T10:00:00Z'),
    pr(2, 'kk', 'Task: CT-06\nModel: claude-opus-5-5\nRan on: cloud\nI read every line: yes\nTokens: 9000000', '2027-01-06T10:00:00Z'),
    pr(3, 'copycat', 'Task: CT-06\nModel: x\nRan on: cloud\nI read every line: yes', '2027-01-07T10:00:00Z'),
    pr(4, 'farmer', 'Task: LEX-02\nModel: x\nRan on: cloud\nI read every line: yes', '2027-01-08T10:00:00Z', ['no-points']),
    pr(5, 'dependabot[bot]', 'Task: LEX-03', '2027-01-08T10:00:00Z'),
    pr(6, 'closed', 'Task: LEX-04', null),
    pr(7, 'sam', 'Task: CT-05\nModel: x\nRan on: local\nI read every line: yes', '2027-01-09T10:00:00Z'),
  ];
  const result = computeBoard(prs, board, { hallOfFame: [], claims: [{ taskId: 'COM-01', login: 'kk' }, { taskId: 'CT-06', login: 'late' }] });
  assert.deepEqual(result.people.map((p) => [p.login, p.points]), [['kk', 3], ['sam', 1]]);
  assert.deepEqual(result.localLab.map((p) => p.login), ['sam']);
  assert.deepEqual(result.models.map((m) => m.model).sort(), ['claude-opus-5-5', 'granite-3-3b']);
  assert.equal(result.credits.length, 2);
  const md = renderMarkdown(result, { generatedAt: 'now' });
  assert.match(md, /\| 1 \| @kk \| 3 \| 1 \| 0 \|/);
  assert.match(md, /Tokens burned count for nothing/);
  assert.deepEqual(result.inProgress.map((c) => c.taskId), ['COM-01'], 'finished tasks drop out of in-progress');
  assert.match(md, /\| COM-01: Map every AI meetup .* \| @kk \| standard \|/);
  assert.match(md, /\| CT-06 \| @kk \| 3 \| claude-opus-5-5 \| 2027-01-06 \(#2\) \|/);
});

test('claims: no stealing, many at once is fine, exact commands only', () => {
  const issue = { state: 'open', labels: ['community-task', 'tier:standard'], assignees: [] };
  const now = new Date('2027-01-05T10:00:00Z');
  const ok = decideClaim({ command: '/claim', commenter: 'sam', issue, now });
  assert.equal(ok.action, 'assign');
  assert.deepEqual(readMarker(ok.message), { login: 'sam', at: now.toISOString() });

  assert.equal(decideClaim({ command: 'please /claim this for me', commenter: 'a', issue }).action, 'ignore');
  assert.equal(decideClaim({ command: '/claim', commenter: 'a', issue: { ...issue, labels: [] } }).action, 'ignore');
  assert.equal(decideClaim({ command: '/claim', commenter: 'a', issue: { ...issue, assignees: ['sam'] } }).action, 'refuse');
  assert.equal(decideClaim({ command: '/claim', commenter: 'a', issue, openClaims: 3 }).action, 'assign');
  assert.equal(decideClaim({ command: '/claim', commenter: 'a', issue: { ...issue, labels: ['community-task', 'advisory-only'] } }).action, 'refuse');
  assert.equal(decideClaim({ command: '/unclaim', commenter: 'a', issue: { ...issue, assignees: ['sam'] } }).action, 'ignore');
  assert.equal(decideClaim({ command: '/unclaim', commenter: 'sam', issue: { ...issue, assignees: ['sam'] } }).action, 'release');

  const later = new Date('2027-01-08T11:00:00Z');
  assert.deepEqual(expiredClaims([
    { number: 1, assignee: 'a', claimedAt: '2027-01-05T10:00:00Z', hasOpenPr: false },
    { number: 2, assignee: 'b', claimedAt: '2027-01-05T10:00:00Z', hasOpenPr: true },
    { number: 3, assignee: 'c', claimedAt: '2027-01-08T10:00:00Z', hasOpenPr: false },
  ], later), [1]);
});

test('seeded issues carry labels, done criteria and the claim instructions', () => {
  const body = renderIssue(task('LEX-03'), board.tiers);
  assert.match(body, /Standard tier · 3 points/);
  assert.match(body, /- AI agent/);
  assert.match(body, /npm run eval -- LEX-03/);
  assert.deepEqual(issueLabels(task('CT-05')), ['community-task', 'tier:frontier', 'priority:1', 'advisory-only']);
  assert.doesNotMatch(renderIssue(task('CT-05'), board.tiers), /\/claim/);
});

test('doc eval wants the headings, length, links and no em dashes', () => {
  const t = task('COM-02');
  const link = '[source](https://bc-ai.ca/)';
  const body = t.doc.requiredHeadings.map((h) => `## ${h}\n\n${'Plain friendly words about the meetup for new people. '.repeat(12)} ${link}`).join('\n\n');
  assert.deepEqual(checkDoc(t, `# FAQ\n\n${body}`), []);
  const bad = checkDoc(t, '## Who comes\n\nShort \u2014 and thin.').join('\n');
  assert.match(bad, /missing heading: What happens at a meetup/);
  assert.match(bad, /needs 500 to 1400/);
  assert.match(bad, /https links/);
  assert.match(bad, /em dash/);
});

test('table extras: allowed lists, word ranges and em dashes', () => {
  const t = task('DATA-02');
  const row = (v) => ({ videoId: v, summary: 'word '.repeat(40).trim(), primaryTopic: 'data', sourceUrl: `https://www.youtube.com/watch?v=${v}`, accessed: '2026-12-10' });
  assert.deepEqual(checkSourcedTable(t, t.videos.map(row)), []);
  const bad = [{ ...row('nope'), summary: 'Too short \u2014 really.' }];
  const text = checkSourcedTable(t, bad).join('\n');
  assert.match(text, /videoId must be one of/);
  assert.match(text, /summary is 4 words, needs 30 to 70/);
  assert.match(text, /em dash/);
});

test('media eval: kinds, sizes, lengths, credits, faces, voices and file sizes', () => {
  const t = task('ART-02');
  const clip = (i, extra = {}) => ({
    title: `Clip ${i}`, file: `clip-${i}.mp4`, kind: 'video', tool: 'Runway Gen-4', license: 'CC BY 4.0',
    people: 'none', voice: 'none', size: '1080x1920', seconds: 15, captions: 'no speech',
    sources: ['https://bc-ai.ca/communities/vancouver-ai'], ...extra,
  });
  const files = new Map([['clip-1.mp4', 1e6], ['clip-2.mp4', 2e6], ['clip-3.mp4', 3e6], ['huge.mp4', 50e6]]);
  assert.deepEqual(checkMedia(t, [clip(1), clip(2), clip(3)], { localFiles: files }), []);
  const bad = checkMedia(t, [
    clip(1, { people: 'ai-generated', voice: 'cloned', license: 'all rights reserved' }),
    clip(2, { size: '1080x1080', seconds: 45, sources: [] }),
    clip(3, { file: 'huge.mp4' }),
    clip(4, { file: '../evals/run.mjs' }),
  ], { localFiles: files }).join('\n');
  for (const want of ['people must be', 'voice must be', 'license must be', 'size must be', 'seconds must be', 'sources must list', 'over 10 MB', 'plain file name']) {
    assert.match(bad, new RegExp(want), want);
  }
  assert.deepEqual(checkMedia(t, [clip(1, { file: 'https://example.org/clip.mp4' }), clip(2), clip(3)], { localFiles: files }), []);

  const art = task('ART-06');
  const img = (term) => ({ title: term, term, file: `https://example.org/${encodeURIComponent(term)}.png`, kind: 'image', tool: 'Firefly',
    license: 'CC BY 4.0', people: 'none', size: '1200x1200', alt: 'A quiet navy field with a single lime line crossing it.' });
  assert.deepEqual(checkMedia(art, art.terms.map(img)), []);
  const gaps = checkMedia(art, [img(art.terms[0]), { ...img('Vibes'), alt: 'pic' }]).join('\n');
  assert.match(gaps, /missing term/);
  assert.match(gaps, /alt needs/);
  assert.match(gaps, /term must be one of/);

  const audio = task('ART-04');
  const noTranscript = checkMedia(audio, [{ title: 'Explainer', file: 'https://example.org/a.mp3', kind: 'audio', tool: 'ElevenLabs',
    license: 'CC BY 4.0', people: 'none', voice: 'stock', seconds: 75 }]).join('\n');
  assert.match(noTranscript, /transcript is missing/);
});

test('creative tasks carry the creative track and tool labels', () => {
  for (const t of board.tasks.filter((x) => x.family === 'creative')) {
    assert.equal(t.eval, 'media', `${t.id} uses the media eval`);
    assert.ok(t.tools?.length, `${t.id} names its tools`);
    const labels = issueLabels(t);
    assert.ok(labels.includes('track:creative'));
    for (const tool of t.tools) assert.ok(labels.includes(`tool:${tool}`));
    assert.match(renderIssue(t, board.tiers), /## Deliverables/);
    assert.match(t.notOk.join(' '), /faces of real people/);
  }
});

test('leaderboard falls back to the PR title when the Task line is missing', () => {
  const b = computeBoard([{ number: 9, author: 'dom', title: 'LEX-01: draft the Start Here collection', body: 'no disclosure', mergedAt: '2027-01-05T10:00:00Z' }], board);
  assert.equal(b.people[0].login, 'dom');
  assert.equal(b.people[0].points, 3);
});

test('table url fields must be one string, not a list', () => {
  const task = { table: { minRows: 1, required: ['sourceUrl'], urlFields: ['sourceUrl'] } };
  assert.deepEqual(checkSourcedTable(task, [{ sourceUrl: 'https://example.org/a' }]), []);
  assert.match(checkSourcedTable(task, [{ sourceUrl: ['https://example.org/a'] }]).join(), /sourceUrl must be an https url/);
});

test('a task can let rows share a source when other fields tell them apart', () => {
  const row = (org, tierName) => ({ org, tierName, sourceUrl: 'https://example.org/prospectus.pdf' });
  const table = { minRows: 1, required: ['org', 'tierName', 'sourceUrl'], urlFields: ['sourceUrl'], uniqueBy: ['org', 'tierName'] };
  assert.deepEqual(checkSourcedTable({ table }, [row('A', 'Gold'), row('A', 'Silver')]), []);
  assert.match(checkSourcedTable({ table }, [row('A', 'Gold'), row('a', 'gold ')]).join(), /duplicate org and tierName/);
});
