#!/usr/bin/env node
// Turns tasks/tasks.json into labels and GitHub issues.
// Dry run by default: prints what it would create.
// Real run: GITHUB_TOKEN=... node scripts/seed-board.mjs --repo owner/name --apply

import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const LABELS = [
  { name: 'community-task', color: '0b1f3a', description: 'On the Community Tokens board' },
  { name: 'tier:local-lab', color: 'd4e157', description: '1 point. Small and local models welcome' },
  { name: 'tier:standard', color: '9fb3c8', description: '3 points' },
  { name: 'tier:frontier', color: '5c6bc0', description: '8 points. Bring a strong model and a careful human' },
  { name: 'priority:1', color: 'b71c1c', description: 'Do this first' },
  { name: 'priority:2', color: 'ef6c00', description: 'Next up' },
  { name: 'priority:3', color: 'fbc02d', description: 'When you can' },
  { name: 'advisory-only', color: '000000', description: 'Report privately, no PR' },
  { name: 'no-points', color: 'eeeeee', description: 'Merged, but not scored' },
  { name: 'task-idea', color: 'c5e1a5', description: 'Suggested task, not on the board yet' },
  { name: 'track:creative', color: 'daf142', description: 'Creative track: design, film, audio and voice' },
  { name: 'zone:wildcard', color: 'f06292', description: 'Wild card zone: big open questions about how BC + AI grows' },
  { name: 'tool:image', color: 'c3e6cf', description: 'Image credits: Midjourney, Firefly, Ideogram, Nano Banana and similar' },
  { name: 'tool:video', color: 'c3e6cf', description: 'Video credits: Runway, Higgsfield, Kling, Veo, Pika and similar' },
  { name: 'tool:voice', color: 'c3e6cf', description: 'Voice credits: ElevenLabs and similar (stock voices or your own)' },
  { name: 'tool:music', color: 'c3e6cf', description: 'Music and sound credits: Suno, Udio, ElevenLabs Music and similar' },
  { name: 'tool:design', color: 'c3e6cf', description: 'Design tools: Canva, Figma, Adobe Express and similar' },
];

const TOOL_NAMES = {
  image: 'Midjourney, Firefly, Ideogram, Nano Banana or similar',
  video: 'Runway, Higgsfield, Kling, Veo, Pika or similar',
  voice: 'ElevenLabs or similar, with a stock voice or your own',
  music: 'Suno, Udio, ElevenLabs Music or similar',
  design: 'Canva, Figma, Adobe Express or similar',
};

export function renderIssue(task, tiers) {
  const tier = tiers[task.tier];
  const parts = [
    `**${task.id}** · ${tier.label} tier · ${tier.points} point${tier.points === 1 ? '' : 's'} · task owner: ${task.owner}`,
    '',
    '## Why this matters',
    '',
    task.why,
    '',
    '## Done means',
    '',
    ...task.done.map((d) => `- [ ] ${d}`),
    '',
    '## Not OK',
    '',
    ...task.notOk.map((d) => `- ${d}`),
  ];
  if (task.terms) parts.push('', '## Terms', '', task.terms.map((t) => `- ${t}`).join('\n'));
  if (task.table) {
    const fields = task.table.required.map((f) => {
      const allowed = task.table.enums?.[f];
      return allowed && allowed.length <= 12 ? `- \`${f}\`: one of ${allowed.map((a) => `\`${a}\``).join(', ')}` : `- \`${f}\``;
    });
    parts.push('', `## Fields (each row in rows.json, at least ${task.table.minRows} rows)`, '', ...fields);
  }
  if (task.media) {
    const m = task.media;
    const lines = [`- at least ${m.minItems} item${m.minItems === 1 ? '' : 's'} in \`media.json\`, kind: ${m.kinds.join(' or ')}`];
    if (m.sizes) lines.push(`- size: ${m.sizes.join(' or ')}`);
    if (m.seconds) lines.push(`- length: ${m.seconds[0]} to ${m.seconds[1]} seconds`);
    lines.push('- small files (under 10 MB) go in the folder, bigger ones go at an https link');
    lines.push('- every item: title, file, kind, tool, license "CC BY 4.0", people ("none" or "real-photo-untouched"); audio and video also need voice ("none", "stock" or "own")');
    lines.push('- images need alt text, audio needs a transcript, video needs captions (or "no speech")');
    parts.push('', '## Deliverables', '', ...lines);
  }
  if (task.tools) parts.push('', '## Good tools for this', '', ...task.tools.map((t) => `- ${t}: ${TOOL_NAMES[t]}`));
  if (task.events) parts.push('', '## Events', '', task.events.map((e) => `- ${e}`).join('\n'));
  if (task.doc) parts.push('', '## Required headings', '', task.doc.requiredHeadings.map((h) => `- ${h}`).join('\n'));
  if (task.videos) parts.push('', '## Videos', '', task.videos.map((v) => `- https://www.youtube.com/watch?v=${v}`).join('\n'));
  parts.push(
    '',
    '## How to take it',
    '',
    task.eval === 'advisory'
      ? 'Do not claim this or open a PR. Open a private security advisory on this repo (Security tab, "Report a vulnerability").'
      : `Fork the repo, point your agent at AGENTS.md and this issue, and go. Optional: comment \`/claim\` on its own line so others know you're on it. Submit to \`submissions/${task.id}/\` only. Run \`npm run eval -- ${task.id}\` before asking for review.`,
  );
  return parts.join('\n');
}

export function issueLabels(task) {
  const labels = ['community-task', `tier:${task.tier}`, `priority:${task.priority}`];
  if (task.eval === 'advisory') labels.push('advisory-only');
  if (task.family === 'creative') labels.push('track:creative');
  if (task.wildcard) labels.push('zone:wildcard');
  for (const t of task.tools ?? []) labels.push(`tool:${t}`);
  return labels;
}

async function gh(repo, token, method, route, body) {
  const res = await fetch(`https://api.github.com/repos/${repo}${route}`, {
    method,
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok && res.status !== 422) throw new Error(`${method} ${route}: ${res.status} ${await res.text()}`);
  return res.status === 422 ? null : res.json();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { tasks, tiers } = JSON.parse(await readFile(path.join(root, 'tasks', 'tasks.json'), 'utf8'));
  const apply = process.argv.includes('--apply');
  const repo = process.argv[process.argv.indexOf('--repo') + 1];
  const ordered = [...tasks].sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));

  if (!apply) {
    for (const t of ordered) console.log(`[${issueLabels(t).join(', ')}] ${t.id}: ${t.title}`);
    console.log(`\n${ordered.length} issues, ${LABELS.length} labels. Re-run with --repo owner/name --apply to create them.`);
  } else {
    const token = process.env.GITHUB_TOKEN;
    if (!repo || !token) throw new Error('--apply needs --repo owner/name and GITHUB_TOKEN');
    for (const l of LABELS) await gh(repo, token, 'POST', '/labels', l);
    const existing = await gh(repo, token, 'GET', '/issues?state=all&labels=community-task&per_page=100');
    const have = new Set((existing ?? []).map((i) => i.title.split(':')[0]));
    for (const t of ordered) {
      if (have.has(t.id)) continue;
      const issue = await gh(repo, token, 'POST', '/issues', {
        title: `${t.id}: ${t.title}`,
        body: renderIssue(t, tiers),
        labels: issueLabels(t),
      });
      console.log(`#${issue.number} ${t.id}`);
    }
  }
}
