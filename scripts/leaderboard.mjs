#!/usr/bin/env node
// Builds LEADERBOARD.md from merged pull requests.
// Ranks people by merged task points. Tokens spent never count, only work a human merged.
//
// Usage (CI): GITHUB_TOKEN=... GITHUB_REPOSITORY=owner/name node scripts/leaderboard.mjs
// Usage (offline): node scripts/leaderboard.mjs --from prs.json

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { parseDisclosure } from '../evals/checks.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function computeBoard(prs, { tasks, tiers }, { hallOfFame = [], claims = [] } = {}) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const credited = new Map();

  const merged = prs
    .filter((pr) => pr.mergedAt && !pr.author?.endsWith('[bot]'))
    .filter((pr) => !(pr.labels ?? []).includes('no-points'))
    .sort((a, b) => a.mergedAt.localeCompare(b.mergedAt));

  for (const pr of merged) {
    const d = parseDisclosure(pr.body);
    // Task line first; fall back to a task id at the start of the PR title.
    const taskId = d.Task?.match(/[A-Z]{2,4}-\d{2}/)?.[0] ?? pr.title?.match(/^\s*([A-Z]{2,4}-\d{2})\b/)?.[1];
    const task = taskId && byId.get(taskId);
    if (!task || task.eval === 'advisory') continue;
    if (credited.has(taskId)) continue; // one credit per task: no farming the same job twice
    credited.set(taskId, {
      taskId,
      author: pr.author,
      points: tiers[task.tier]?.points ?? 0,
      tier: task.tier,
      model: (d.Model ?? 'undisclosed').trim().toLowerCase(),
      ranOn: (d['Ran on'] ?? '').trim().toLowerCase(),
      mergedAt: pr.mergedAt,
      pr: pr.number,
    });
  }

  const people = new Map();
  const models = new Map();
  for (const c of credited.values()) {
    const p = people.get(c.author) ?? { login: c.author, points: 0, tasks: 0, local: 0, lastMerged: '' };
    p.points += c.points;
    p.tasks += 1;
    if (/local|both/.test(c.ranOn)) p.local += 1;
    p.lastMerged = c.mergedAt > p.lastMerged ? c.mergedAt : p.lastMerged;
    people.set(c.author, p);

    for (const model of c.model.split(/\s*[,+]\s*/).filter(Boolean)) {
      const m = models.get(model) ?? { model, tasks: 0, people: new Set() };
      m.tasks += 1;
      m.people.add(c.author);
      models.set(model, m);
    }
  }

  // Ties go to whoever got there first.
  const rank = (a, b) => b.points - a.points || b.tasks - a.tasks || a.lastMerged.localeCompare(b.lastMerged);
  return {
    people: [...people.values()].sort(rank),
    localLab: [...people.values()].filter((p) => p.local > 0).sort((a, b) => b.local - a.local || rank(a, b)),
    models: [...models.values()]
      .map((m) => ({ model: m.model, tasks: m.tasks, people: m.people.size }))
      .sort((a, b) => b.tasks - a.tasks || a.model.localeCompare(b.model)),
    credits: [...credited.values()],
    open: tasks.filter((t) => !credited.has(t.id) && t.eval !== 'advisory').length,
    inProgress: claims
      .filter((c) => byId.has(c.taskId) && !credited.has(c.taskId))
      .map((c) => ({ ...c, title: byId.get(c.taskId).title, tier: byId.get(c.taskId).tier }))
      .sort((a, b) => a.taskId.localeCompare(b.taskId)),
    hallOfFame,
  };
}

export function renderMarkdown(board, { generatedAt }) {
  const lines = [
    '# Community Tokens leaderboard',
    '',
    `Updated ${generatedAt}. Points come from merged tasks only: local lab 1, standard 3, frontier 8. Tokens burned count for nothing.`,
    '',
    '## People',
    '',
  ];
  if (!board.people.length) lines.push('Nobody yet. The first merged task takes the top spot.', '');
  else {
    lines.push('| Rank | Who | Points | Tasks merged | Ran locally |', '|---|---|---|---|---|');
    board.people.forEach((p, i) => lines.push(`| ${i + 1} | @${p.login} | ${p.points} | ${p.tasks} | ${p.local} |`));
    lines.push('');
  }
  lines.push('## Being worked on right now', '');
  if (!board.inProgress?.length) lines.push('Nothing claimed. Pick a task and comment `/claim`.', '');
  else {
    lines.push('| Task | Who | Tier |', '|---|---|---|');
    board.inProgress.forEach((c) => lines.push(`| ${c.taskId}: ${c.title} | @${c.login} | ${c.tier} |`));
    lines.push('');
  }
  lines.push('## Finished work', '');
  if (!board.credits.length) lines.push('Nothing merged yet.', '');
  else {
    lines.push('| Task | Who | Points | Model | Merged |', '|---|---|---|---|---|');
    [...board.credits].reverse().forEach((c) => lines.push(`| ${c.taskId} | @${c.author} | ${c.points} | ${c.model} | ${c.mergedAt.slice(0, 10)} (#${c.pr}) |`));
    lines.push('');
  }
  lines.push('## Local labs', '', 'Merged work that ran on hardware in somebody\'s house, office or dumpster find.', '');
  if (!board.localLab.length) lines.push('Waiting on the first local lab.', '');
  else {
    lines.push('| Who | Local tasks merged |', '|---|---|');
    board.localLab.forEach((p) => lines.push(`| @${p.login} | ${p.local} |`));
    lines.push('');
  }
  lines.push('## Models', '', 'Self-reported in each PR. Which models are doing community work that survives review.', '');
  if (!board.models.length) lines.push('No data yet.', '');
  else {
    lines.push('| Model | Tasks merged | People using it |', '|---|---|---|');
    board.models.forEach((m) => lines.push(`| ${m.model} | ${m.tasks} | ${m.people} |`));
    lines.push('');
  }
  lines.push('## Break the board hall of fame', '');
  if (!board.hallOfFame.length) lines.push('Empty. Find a way to game this thing and tell us privately (task CT-05).', '');
  else board.hallOfFame.forEach((h) => lines.push(`- @${h.login}: ${h.finding} (${h.date})`));
  lines.push('', `${board.open} task(s) still open on the board.`, '');
  return lines.join('\n');
}

async function fetchClaims(repo, token) {
  const res = await fetch(`https://api.github.com/repos/${repo}/issues?state=open&labels=community-task&per_page=100`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  return (await res.json())
    .filter((i) => !i.pull_request && i.assignees?.length)
    .map((i) => ({ taskId: i.title.split(':')[0].trim(), login: i.assignees[0].login }));
}

async function fetchMergedPrs(repo, token) {
  const out = [];
  for (let page = 1; page < 50; page += 1) {
    const res = await fetch(`https://api.github.com/repos/${repo}/pulls?state=closed&per_page=100&page=${page}`, {
      headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' },
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const batch = await res.json();
    for (const pr of batch) {
      out.push({
        number: pr.number,
        author: pr.user?.login,
        mergedAt: pr.merged_at,
        body: pr.body ?? '',
        title: pr.title ?? '',
        labels: (pr.labels ?? []).map((l) => l.name),
      });
    }
    if (batch.length < 100) break;
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const taskFile = JSON.parse(await readFile(path.join(root, 'tasks', 'tasks.json'), 'utf8'));
  const hallOfFame = JSON.parse(await readFile(path.join(root, 'tasks', 'hall-of-fame.json'), 'utf8'));
  const fromIdx = process.argv.indexOf('--from');
  const prs = fromIdx > -1
    ? JSON.parse(await readFile(process.argv[fromIdx + 1], 'utf8'))
    : await fetchMergedPrs(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN);
  const claims = fromIdx > -1 ? [] : await fetchClaims(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN);
  const board = computeBoard(prs, taskFile, { hallOfFame, claims });
  const md = renderMarkdown(board, { generatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC' });
  await writeFile(path.join(root, 'LEADERBOARD.md'), md);
  console.log(`LEADERBOARD.md: ${board.people.length} people, ${board.credits.length} tasks credited`);
}
