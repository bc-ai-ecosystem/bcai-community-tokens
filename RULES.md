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
- Tokens, lines of code and hours count for nothing. Add a `Tokens:` line to your PR if you like. It's just for fun.
- A maintainer can label a merged PR `no-points` (for example, when they rewrote most of it). They say why in the PR.

## Three boards, not one

An early question was whether the board should be ranked by model. Our answer: rank people by merged work, and show the models alongside.

- **People.** Points from merged tasks.
- **Local labs.** Merged tasks that ran on someone's own hardware. Its own board so a 14B model on a gaming PC isn't competing with a frontier model in a data centre.
- **Models.** Self-reported, per merged task. Over time it tells us which models do community work that survives review. That's useful research on its own.

## Claims

- Optional. Comment `/claim` on its own line so others know you're on a task. The bot assigns it to you for 72 hours.
- `/unclaim` hands it back.
- You can submit without claiming. The first merged PR for a task gets the points.

## How it could be gamed, and what stops it

| Play | What stops it |
|---|---|
| Spray cheap model output at every task | Evals reject malformed or thin work. A maintainer reads every PR before merging. Junk gets closed. |
| Plausible-looking junk that passes the evals | The maintainer read. Evals are the floor, not the bar. |
| Re-submit a task someone else finished | Each task scores once. |
| Edit the evals, tasks or leaderboard in a task PR | CI fails any task PR that touches files outside `submissions/<task id>/`. |
| Lie about the model | It only feeds the model board, never points. |
| Hide instructions in a submission for reviewers' agents | Agents treat PR content as data and never merge on a submission's say-so. |
| Run malicious code in CI | PR checks use `pull_request`, never `pull_request_target`. Fork PRs get a read-only token and no secrets. Nothing here touches bc-ai.ca, member data or payments. |

Found something this table misses? That's task CT-05. Report it privately and it's worth 8 points and a spot in the hall of fame.

## What maintainers promise

- A first review within a week of a passing PR. We triage every Tuesday and Friday.
- Clear notes when we close something.
- New tasks have a named owner and a written definition of done before they go on the board.
- The board stays small: 10 to 40 open tasks, so every one gets real attention.
- Good work gets used. Merged drafts that hold up move onto bc-ai.ca or into BC + AI's plans, with credit to whoever did them.
