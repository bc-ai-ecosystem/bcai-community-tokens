#!/usr/bin/env node
// CI entry point: checks a pull request's disclosure and scope, then runs its task eval.
// Reads the PR from GITHUB_EVENT_PATH and the changed files from CHANGED_FILES (newline-separated).
// Maintainer PRs that don't name a task (rules, evals, new tasks) skip the task checks.

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { checkPullRequest } from './checks.mjs';
import { runEval } from './run.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const event = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8'));
const pr = event.pull_request;
const changedFiles = (process.env.CHANGED_FILES ?? '').split('\n').map((f) => f.trim()).filter(Boolean);
const { tasks } = JSON.parse(await readFile(path.join(root, 'tasks', 'tasks.json'), 'utf8'));
const maintainer = ['OWNER', 'MEMBER', 'COLLABORATOR'].includes(pr.author_association);
const touchesSubmissions = changedFiles.some((f) => f.startsWith('submissions/') && f !== 'submissions/README.md');

if (maintainer && !touchesSubmissions && !/^\s*[-*]?\s*\**Task/im.test(pr.body ?? '')) {
  console.log('Maintainer change outside submissions/: task checks skipped. Tests still run.');
  process.exit(0);
}

const { task, problems } = checkPullRequest({ body: pr.body, changedFiles, taskIds: tasks.map((t) => t.id) });
if (task && !problems.length) problems.push(...(await runEval(task)));

if (problems.length) {
  console.error(`This PR is not ready yet (${problems.length} problem(s)):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`${task}: disclosure, scope and eval all pass. A human reviewer takes it from here.`);
