# Standing up the public repo

This folder is the whole kit. It lives inside `bcai-website` for now because that repo is private and deploys bc-ai.ca on merge, so it is the wrong place for strangers' pull requests. The board itself belongs in its own public repo with nothing valuable in it.

## One-time setup (about ten minutes)

From a checkout of `bcai-website` with `gh` signed in:

```sh
cp -R community-tokens /tmp/bcai-community-tokens
cd /tmp/bcai-community-tokens
mv github .github
git init -b main && git add . && git commit -m "Community Tokens board"
gh repo create WalksWithASwagger/bcai-community-tokens --private --source . --push
npm test
GITHUB_TOKEN="$(gh auth token)" node scripts/seed-board.mjs --repo WalksWithASwagger/bcai-community-tokens --apply
```

That creates the repo private, pushes the kit, and opens the 17 starter tasks with labels. Flip it public when you're ready to launch.

Note: `gh auth token` hands the script your own token for one run. It only creates labels and issues in the new repo.

## Repo settings before going public

- **Settings > Actions > General:** "Require approval for first-time contributors". Workflow permissions: read by default (the workflows ask for what they need).
- **Settings > Code security:** turn on private vulnerability reporting (CT-05 depends on it).
- **Settings > Branches:** protect `main`. Require the `evals` check and one review. Allow GitHub Actions to push to `main` (the leaderboard workflow commits `LEADERBOARD.md`), or point that workflow at a `board` branch instead.
- **Collaborators:** maintainers only. Contributors work from forks.

## Running it

- New task: add it to `tasks/tasks.json` with an owner, a why, a done list and an eval, run `npm test`, merge, run the seed script again (it skips tasks that already have issues).
- Review: run `npm run eval -- <id>` on the PR branch if you want to double-check CI, then read it like an editor.
- Moving accepted work into bc-ai.ca (lexicon entries, chapters, research tables) is a separate PR in `bcai-website` by a maintainer, with credit to the contributor.

## Later

- Member profile bling on bc-ai.ca: a badge fed by `LEADERBOARD.md`, opt-in, members only. Needs its own issue in `bcai-website`.
- Moving the repo to a BC + AI GitHub organization if one gets set up.
