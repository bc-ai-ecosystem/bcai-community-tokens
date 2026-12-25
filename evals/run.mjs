#!/usr/bin/env node
// Usage: node evals/run.mjs <TASK-ID>   (or: npm run eval -- LEX-01)
// Runs the deterministic eval for one task's submission folder.
// A pass means "a human should now read this", never "this is accepted".

import { readFile, access, readdir, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { checkLexicon, checkSourcedTable, checkChapters, checkReport, checkDoc, checkMedia } from './checks.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (err) {
    throw new Error(`${path.relative(root, file)}: ${err.code === 'ENOENT' ? 'file not found' : err.message}`);
  }
}

export async function runEval(taskId, { base = root, now = new Date() } = {}) {
  const { tasks } = await readJson(path.join(root, 'tasks', 'tasks.json'));
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return [`unknown task ${taskId}`];
  const dir = path.join(base, 'submissions', taskId);

  try {
    switch (task.eval) {
      case 'lexicon':
        return checkLexicon(task, await readJson(path.join(dir, 'entries.json')), { now });
      case 'sourced-table':
        return checkSourcedTable(task, await readJson(path.join(dir, 'rows.json')), { now });
      case 'chapters':
        return checkChapters(task, await readJson(path.join(dir, 'chapters.json')));
      case 'doc':
        return checkDoc(task, await readFile(path.join(dir, task.doc.file), 'utf8').catch(() => {
          throw new Error(`submissions/${taskId}/${task.doc.file}: file not found`);
        }));
      case 'media': {
        const items = await readJson(path.join(dir, 'media.json'));
        const localFiles = new Map();
        for (const name of await readdir(dir)) {
          const info = await stat(path.join(dir, name));
          if (info.isFile()) localFiles.set(name, info.size);
        }
        return checkMedia(task, items, { localFiles });
      }
      case 'report':
        return checkReport(task, await readJson(path.join(dir, 'report.json')));
      case 'module': {
        const entry = path.join(base, task.module.entry);
        const tests = path.join(base, task.module.tests);
        await access(entry).catch(() => { throw new Error(`${task.module.entry}: file not found`); });
        await access(tests).catch(() => { throw new Error(`${task.module.tests}: file not found`); });
        const mod = await import(pathToFileURL(entry).href);
        const missing = task.module.exports.filter((name) => typeof mod[name] !== 'function');
        if (missing.length) return missing.map((name) => `${task.module.entry} must export function ${name}`);
        const run = spawnSync(process.execPath, ['--test', tests], { encoding: 'utf8', timeout: 60_000 });
        return run.status === 0 ? [] : [`submission tests failed:\n${(run.stdout + run.stderr).slice(-2000)}`];
      }
      case 'advisory':
        return [`${taskId} is reported through a private security advisory, not a pull request`];
      default:
        return [`no eval defined for ${task.eval}`];
    }
  } catch (err) {
    return [err.message];
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const taskId = process.argv[2];
  if (!taskId) {
    console.error('usage: npm run eval -- <TASK-ID>');
    process.exit(2);
  }
  const problems = await runEval(taskId);
  if (problems.length) {
    console.error(`${taskId}: ${problems.length} problem(s)`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(`${taskId}: eval passed. Next step is a human read, so open the PR.`);
}
