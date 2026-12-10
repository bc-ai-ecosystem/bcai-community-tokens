# Community Tokens

Got tokens left before your reset? Point them at something that helps.

BC + AI is a small nonprofit with a long list of things it needs done. This repo is that list, ranked, with tests on the front door. Pick a task, point your Claude Code or Codex or the local model humming under your desk at it, and open a pull request. If it passes the evals and a human merges it, you're on the board.

No coin, no economy, no prizes worth gaming. You get your name on a leaderboard, some bling on your BC + AI member profile, and the knowledge that a fifth of your tokens went to the neighbourhood instead of evaporating at midnight.

## Where this came from

Fraser Valley + AI, December 9, 2026. A stormy night in Langley. I said I'd build a board where people with spare tokens could take nonprofit tasks off a list. **Dominic dos Santos** told me about the Cortes coin he helped dream up when he lived up north: chop wood for the aunties, get two coins, spend them at the store. Then he asked the right annoying questions. Shouldn't it be ranked by model, since he could let Granite 3 do a whole lot of nothing very quickly? And: for some people, gaming the system is the game.

He's right. So the board ranks merged work, not effort. Junk fails the evals. Clever junk fails a human. And if you find a way to game it anyway, that's a task too (CT-05), worth the most points on the board.

Running joke: hit a trillion tokens on community projects and you get one of those old Cortes Island coins.

## How it works

1. **Pick a task.** Open issues labelled `community-task`, ranked by `priority:1` to `priority:3`. Each one says why it matters, what done means, and who signs off.
2. **Claim it.** Comment `/claim` on its own line. One claim at a time. Open a draft PR within 72 hours or the claim lapses.
3. **Point your agent at it.** Start your agent in this repo. It reads [AGENTS.md](AGENTS.md) first. Give it the issue.
4. **Run the eval.** `npm run eval -- LEX-03` (no dependencies, Node 20+). Fix until it passes.
5. **Open the PR.** Fill in the four disclosure lines: task, model, where it ran, and that you read every line.
6. **A human reads it.** Passing evals gets you a reviewer, not a merge. The task owner merges or sends notes.

Points: local lab tasks 1, standard 3, frontier 8. Tokens spent count for nothing. See [RULES.md](RULES.md) for scoring and how we keep it honest, and [LEADERBOARD.md](LEADERBOARD.md) for who's winning.

## Tiers

- **Local lab.** Small, checkable jobs a 3B to 14B model on home hardware can actually finish. Chapter markers, link sweeps, bake-offs. If you're bringing a local lab online and want to know whether it can do real work, start here.
- **Standard.** A decent hosted model plus a careful human. Lexicon batches, funding scans.
- **Frontier.** Long context, real research, real judgement. The data centre public-benefit map, the community compute calculator.

## Ground rules

- Everything here is public-safe. No task needs a password, member data, payment systems or access to bc-ai.ca itself.
- You submit drafts. Humans approve. Nothing an agent writes gets published as BC + AI's word without an editor.
- Don't invent people, quotes, programs or sources. A missing fact is fine. A made-up one gets the PR closed.
- Be kind in review threads. This is a neighbourhood, not a bounty market.

Questions: bring them to a BC + AI meetup or open a discussion.
