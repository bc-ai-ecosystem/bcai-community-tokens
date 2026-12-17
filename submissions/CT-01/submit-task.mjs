#!/usr/bin/env node
// submit-task.mjs — one-command harness: claim -> deliverable check -> eval gate -> commit/push -> PR.
//
// Usage:
//   node scripts/submit-task.mjs --task <TASK-ID> [options]
//
// Options:
//   --task <ID>          Required. A task id from tasks/tasks.json (e.g. CT-03).
//   --submission-dir <p> Where the deliverable already lives (default: submissions/<ID>).
//                        Copied into place under submissions/<ID>/ before the eval gate runs.
//   --dry-run            Do everything locally (branch, stage, commit, eval) but skip push and PR,
//                        then roll the branch back so the repo is left as it was.
//   --model <name>       Disclosure: which model did the work. Default "unknown".
//   --ran-on <where>     Disclosure: cloud or local hardware. Default "cloud".
//   --tokens <n>          Optional disclosure: rough token spend, just for fun.
//   --no-claim            Skip the /claim comment on the task issue.
//   --branch <name>       Branch name to use (default: task/<lowercased-id>).
//   --repo <owner/name>   Upstream repo (default: bc-ai-ecosystem/bcai-community-tokens).
//   --fork <owner/name>   Fork to push the branch to (default: domdoss/bcai-community-tokens).
//   --json                Emit a machine-readable pass/fail report on stdout.
//
// Contract with the repo's rules (RULES.md):
//   - Never commits to main. Always works on a fresh branch off origin/main.
//   - The eval gate is `npm run eval -- <ID>` (evals/run.mjs), run for real, never skipped.
//   - A PR description always carries the CC BY 4.0 disclosure block that evals/check-pr.mjs checks.
//   - Only submissions/<ID>/ files are ever staged; nothing outside the task folder is touched.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
// Repo root: defaults to one level up from this script (its home is scripts/),
// but can be relocated into a submissions folder — so allow an override via
// BCAI_REPO_ROOT and fall back by walking up until tasks/tasks.json is found.
function findRepoRoot(start) {
  let dir = start;
  for (let i = 0; i < 6; i++) {
    if (existsSync(path.join(dir, 'tasks', 'tasks.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return start;
}
const root = process.env.BCAI_REPO_ROOT || findRepoRoot(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));

// The evaluator lives at the repo root; when this harness is relocated into a
// submissions folder (e.g. submissions/CT-01/) the relative import breaks, so we
// resolve it dynamically and allow an override via BCAI_EVAL_RUNNER.
const evalRunner = process.env.BCAI_EVAL_RUNNER || pathToFileURL(path.join(root, 'evals', 'run.mjs')).href;
const { runEval } = await import(evalRunner);

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    if (['dry-run', 'no-claim', 'json'].includes(key)) opts[key] = true;
    else opts[key] = argv[++i];
  }
  return opts;
}

function git(args, { check = true } = {}) {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (check && r.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${(r.stderr || r.stdout).trim()}`);
  return r;
}

function gh(args) {
  const r = spawnSync('gh', args, { cwd: root, encoding: 'utf8' });
  return { ok: r.status === 0, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const report = { task: null, steps: [], pass: false, dryRun: !!opts['dry-run'] };
  const step = (name, ok, detail) => {
    report.steps.push({ name, ok, detail });
    if (!opts.json) console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  };

  try {
    // ---- 1. Resolve the task -------------------------------------------------
    const taskId = (opts.task || '').toUpperCase();
    if (!taskId) throw new Error('missing --task <TASK-ID>');
    report.task = taskId;
    const board = JSON.parse(await readFile(path.join(root, 'tasks', 'tasks.json'), 'utf8'));
    const task = board.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error(`task ${taskId} is not on the board (tasks/tasks.json)`);
    step('resolve task', true, `${taskId}: ${task.title}`);

    if (task.eval === 'advisory') {
      step('eval gate', false, `${taskId} is advisory-only: reported privately, no PR. Nothing to submit.`);
      finish(report, opts);
      return;
    }

    // ---- 2. Deliverable check --------------------------------------------------
    const srcDir = path.resolve(root, opts['submission-dir'] || path.join('submissions', taskId));
    const destDir = path.join(root, 'submissions', taskId);
    let files = [];
    try {
      files = await readdir(srcDir);
      if (!files.length) throw new Error('empty directory');
    } catch {
      step('deliverable check', false, `no deliverable found at ${path.relative(root, srcDir)}. Build submissions/${taskId}/ first or pass --submission-dir.`);
      finish(report, opts);
      return;
    }
    if (srcDir !== destDir) await mkdir(destDir, { recursive: true });
    await rm(destDir, { recursive: true, force: true });
    await cp(srcDir, destDir, { recursive: true });
    step('deliverable check', true, `${files.length} file(s) staged under submissions/${taskId}/`);

    // ---- 3. Eval gate -----------------------------------------------------------
    const problems = await runEval(taskId);
    if (problems.length) {
      step('eval gate', false, problems.join('; ').slice(0, 500));
      finish(report, opts);
      return;
    }
    step('eval gate', true, `npm run eval -- ${taskId} equivalent passed`);

    // ---- 4. Branch off origin/main ------------------------------------------------
    const branch = opts.branch || `task/${taskId.toLowerCase()}`;
    git(['fetch', 'origin', 'main'], { check: false });
    const base = 'refs/remotes/origin/main';
    if (git(['rev-parse', '--verify', branch], { check: false }).status === 0) git(['branch', '-D', branch]);
    git(['checkout', '-b', branch, base]);
    step('branch', true, `${branch} off origin/main`);

    // ---- 5. Commit -----------------------------------------------------------------
    git(['add', '--', `submissions/${taskId}`]);
    const staged = git(['diff', '--cached', '--name-only']).stdout.trim();
    if (!staged) throw new Error('nothing staged; refusing to commit');
    const outside = staged.split('\n').filter((f) => !f.startsWith(`submissions/${taskId}/`));
    if (outside.length) throw new Error(`harness must only touch submissions/${taskId}/, saw: ${outside.join(', ')}`);
    git(['commit', '-m', `${taskId}: submission via submit-task harness`, '-m', `Task: ${taskId}\nModel: ${opts.model || 'unknown'}\nRan on: ${opts['ran-on'] || 'cloud'}`]);
    step('commit', true, git(['log', '--oneline', '-1']).stdout.trim());

    // ---- 6. Claim (best effort) ------------------------------------------------------
    if (!opts['no-claim']) {
      const repo = opts.repo || 'bc-ai-ecosystem/bcai-community-tokens';
      const found = gh(['issue', 'list', '--repo', repo, '--state', 'open', '--search', `in:title ${taskId}`, '--limit', '5', '--json', 'number,title']);
      let claimed = false;
      if (found.ok && found.out) {
        try {
          const issues = JSON.parse(found.out);
          const issue = issues.find((i) => i.title.toUpperCase().startsWith(taskId));
          if (issue) {
            const c = gh(['issue', 'comment', String(issue.number), '--repo', repo, '--body', '/claim']);
            claimed = c.ok;
            step('claim', claimed, claimed ? `posted /claim on issue #${issue.number}` : c.err.slice(0, 200));
          } else step('claim', true, 'no open task issue found; skipping (a submission does not require a claim)');
        } catch {
          step('claim', true, 'could not parse issue search results; skipping claim');
        }
      } else step('claim', true, `issue lookup unavailable (${found.err.slice(0, 120)}); continuing without claim`);
    } else step('claim', true, 'skipped (--no-claim)');

    // ---- 7. Push + PR ------------------------------------------------------------------
    if (opts['dry-run']) {
      const sha = git(['rev-parse', '--short', 'HEAD']).stdout.trim();
      step('push+PR', true, `dry run: skipped push and PR; branch ${branch} was at ${sha}`);
      git(['checkout', '--quiet', 'main']);
      git(['branch', '-D', branch]);
      step('rollback', true, `dry-run branch ${branch} deleted; working tree left as it was`);
    } else {
      const fork = opts.fork || 'domdoss/bcai-community-tokens';
      const repo = opts.repo || 'bc-ai-ecosystem/bcai-community-tokens';
      const p = gh(['push', fork, `${branch}:${branch}`, '--repo', root]);
      if (!p.ok) throw new Error(`push failed: ${p.err.slice(0, 300)}`);
      step('push', true, `pushed ${branch} to ${fork}`);

      const body = [
        `Task: ${taskId}`,
        `Model: ${opts.model || 'unknown'}`,
        `Ran on: ${opts['ran-on'] || 'cloud'}`,
        opts.tokens ? `Tokens: ${opts.tokens}` : null,
        '',
        task.title,
        '',
        'Submitted with scripts/submit-task.mjs. The eval gate (`npm run eval -- <task id>`) passed before this PR was opened.',
        '',
        '---',
        'License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) — see LICENSE-CONTENT.md.',
      ].filter((l) => l !== null).join('\n');
      const pr = gh(['pr', 'create', '--repo', repo, '--head', `${fork.split('/')[0]}:${branch}`, '--title', `${taskId}: ${task.title}`, '--body', body]);
      if (!pr.ok) throw new Error(`PR creation failed: ${pr.err.slice(0, 300)}`);
      step('PR', true, pr.out);
    }

    report.pass = true;
  } catch (err) {
    step('fatal', false, err.message);
    report.pass = false;
    // Best-effort rollback so a failed run does not leave the repo sitting on the harness branch.
    const cur = git(['symbolic-ref', '--short', 'HEAD'], { check: false }).stdout.trim();
    if (cur && cur !== 'main') git(['checkout', '--quiet', 'main'], { check: false });
  }

  finish(report, opts);
}

function finish(report, opts) {
  if (opts.json || opts['dry-run']) console.log(JSON.stringify(report, null, 2));
  else {
    console.log(`\n${report.task ?? '?'}: ${report.pass ? 'PASS' : 'FAIL'}`);
    for (const s of report.steps) console.log(`  ${s.ok ? '+' : '-'} ${s.name}${s.detail ? `: ${s.detail}` : ''}`);
  }
  process.exit(report.pass ? 0 : 1);
}

main();