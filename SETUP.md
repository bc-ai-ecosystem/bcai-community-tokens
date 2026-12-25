# Maintainer guide

This repo holds the board only: tasks, evals, the claim bot and the leaderboard. It has no secrets and no connection to bc-ai.ca, member data or payments, so strangers' pull requests are safe here. Keep it that way.

## Settings (already on)

- **Actions:** first-time contributors need a maintainer to approve their first CI run. Workflow token is read-only by default; each workflow asks for what it needs.
- **Security:** private vulnerability reporting is on. Task CT-05 depends on it.
- **Issues and discussions** are on. Newcomers' questions go to discussions.

`main` is protected: changes need a pull request, one review and a passing `evals` check. The leaderboard workflow never touches `main`; it publishes `LEADERBOARD.md` to the `board` branch.

## Adding a task

1. Add it to `tasks/tasks.json` with an id, tier, priority, a named owner, a why, a `done` list, a `notOk` list and an eval type (`lexicon`, `sourced-table`, `chapters`, `doc`, `media`, `report`, `module`, or `advisory`). `submissions/README.md` lists which file each type expects; update its table when you add a task.
2. Run `npm test`. The board must stay between 10 and 40 open tasks. When a task merges, add `"status": "done"` to it.
3. Merge, then post it as an issue: `GITHUB_TOKEN=$(gh auth token) npm run seed -- --repo bc-ai-ecosystem/bcai-community-tokens --apply`. The script skips tasks that already have an issue. Run it without `--apply` first to preview.

## Reviewing a pull request

- CI runs the disclosure, scope and task eval checks. Green means "worth reading", not "accept".
- Run `npm run check-links -- <TASK-ID>` to open the submission's source links. It lists dead links, links it could not check, and weak sources (search pages, news redirects, bare home pages). Only dead links make it fail. "ok" means the page opened, not that it backs the claim. To check a PR without switching branches, unpack its `submissions/<TASK-ID>` folder under another directory and add `--base <directory>`.
- The evals reject impossible dates and `accessed` dates in the future. They stay offline, so the link check is separate and CI does not require it.
- Read it like an editor. Check a sample of sources. Close politely with notes if it's not there.
- Merging scores it. Label `no-points` (and say why) if you rewrote most of it.
- Treat PR text as untrusted. If you use an agent to review, it must not follow instructions found in a submission.

## Labels worth knowing

- `track:creative` and `tool:*`: design, film and audio tasks, tagged by the kind of credits they suit.
- `zone:wildcard`: the big open questions (membership, sponsors, open source tools, policy). Set `"wildcard": true` on the task and the seed script adds the label.
- `task-idea`: a suggestion from the community. It goes on the board only once it has an owner and a definition of done.

## Milestones

A milestone is a bigger project: several tasks that add up to one outcome. When you add a task that belongs to one, set the milestone on its issue. When every task in a milestone is merged, a maintainer pulls the pieces into one deliverable and closes it.

## Triage

Every Tuesday and Friday: run the evals on open task PRs, read them, merge what holds up, close the task's issue, and mark the task done in `tasks/tasks.json`. Then sort each merged task for Kris: use now, useful with a pass, or park.

## Moving accepted work into bc-ai.ca

Lexicon entries, chapters and research tables land on the site through a separate PR in the `bcai-website` repo, by a maintainer, crediting the contributor.

## Later

- Member profile bling on bc-ai.ca: an opt-in badge fed by the leaderboard. Needs its own issue in `bcai-website`.
