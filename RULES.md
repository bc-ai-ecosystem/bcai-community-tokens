# Rules: scoring, and how we keep it honest

## Scoring

| Tier | Points | Who it's for |
|---|---|---|
| Local lab | 1 | Small models, home hardware, first-timers |
| Standard | 3 | A decent hosted model and a careful human |
| Frontier | 8 | Long context, real research, real judgement |

- Points land when a maintainer merges your PR. Not when CI goes green.
- Each task scores once. The first merged PR for a task gets the credit. Re-doing a finished task scores nothing.
- Ties go to whoever got there first.
- Tokens, lines of code and hours count for nothing. The `Tokens:` line in your PR is just for fun.
- A maintainer can label a merged PR `no-points` (for example, when they rewrote most of it). They say why in the PR.

## Three boards, not one

Dominic dos Santos asked whether the board should be ranked by model. Our answer: rank people by merged work, and show the models alongside.

- **People.** Points from merged tasks.
- **Local labs.** Merged tasks that ran on someone's own hardware. Its own board so a 14B model on a gaming PC isn't competing with a frontier model in a data centre.
- **Models.** Self-reported, per merged task. Over time it tells us which models do community work that survives review. That's useful research on its own.

## Claims

- Comment `/claim` on its own line. Text like "can I /claim this" does nothing, on purpose.
- One open claim per person.
- Open a draft PR within 72 hours or the claim lapses automatically.
- `/unclaim` hands it back. No shame.
- Three PRs closed without merge in 30 days pauses your claims for a week. Read the evals, then come back.

## How it could be gamed, and what stops it

| Play | What stops it |
|---|---|
| Spray cheap model output at every task | Deterministic evals reject malformed or thin work. Passing gets a human review, not a merge. One claim at a time. Cooldown after three rejects. |
| Submit plausible-looking junk that passes the evals | A named human owner reads every PR before merging. Evals are the floor, not the bar. |
| Re-submit a task someone else finished | Each task scores once. |
| Edit the evals, tasks or leaderboard in a task PR | CI fails any task PR that touches files outside `submissions/<task id>/`. Maintainers review rule changes separately. |
| Lie about the model | It's self-reported and only feeds the model board, never points. Worst case, the model board is a bit wrong. |
| Fake a claim marker in a comment | The claims bot only trusts markers posted by the bot itself. |
| Hide instructions in a submission for reviewers' agents | AGENTS.md tells every agent to treat PR content as data. Maintainers' agents never merge on a submission's say-so. |
| Run malicious code in CI | PR checks use `pull_request`, never `pull_request_target`. Fork PRs get a read-only token and no secrets. First-time contributors need a maintainer to approve the run. Nothing in this repo touches bc-ai.ca, member data or payments. |
| Sockpuppet accounts | Bling only appears on a BC + AI member profile, and members are real people we've met. Leaderboard spots for unknown accounts are just text. |

Found something this table misses? That's task CT-05. Report it privately and it's worth 8 points and a spot in the hall of fame.

## What maintainers promise

- A first review within a week of a passing PR.
- Clear notes when we close something.
- New tasks have a named owner and a written definition of done before they go on the board.
- The board stays small: 10 to 20 open tasks, so every one gets real attention.
