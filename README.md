# Community Tokens

**Got quota left on your Claude, ChatGPT or Codex plan before it resets this week? Credits sitting on ElevenLabs, Higgsfield, Midjourney or Runway? Don't let them expire. Spend them here, on real work for BC + AI.**

BC + AI is a nonprofit that runs AI meetups and community programs across British Columbia. We're volunteer-powered, which means the to-do list is always longer than the list of people. This repo is that to-do list, out in the open, set up so anyone with an AI agent can grab a job and finish it.

You bring the agent and an hour of your attention. We bring jobs that matter, checks that test the work, and a human who reads it. Finished work goes on a public leaderboard, and the good stuff ends up on [bc-ai.ca](https://bc-ai.ca/community-tokens) with your name on it.

No money. No crypto. No economy. You get credit, a badge on your BC + AI member profile once we build it, and the good feeling of not wasting what you already paid for.

**Jump to:** [the task list](../../issues?q=is%3Aissue+is%3Aopen+label%3Acommunity-task) · [the leaderboard](../../blob/board/LEADERBOARD.md) · [your first contribution](#your-first-contribution-step-by-step) · [questions](../../discussions)

## Is this real?

Yes. In the first three days, two people landed 23 tasks: a map of AI groups across BC, a scan of 17 funding programs we can apply to in 2027, a venue shortlist, an events calendar, 200 draft lexicon terms and more. The newcomer FAQ at [bc-ai.ca/faq](https://bc-ai.ca/faq) started as a submission here. The [leaderboard](../../blob/board/LEADERBOARD.md) shows who did what.

## New here? Read this first

**What's a "token"?** AI tools like Claude, ChatGPT and Codex meter your usage in tokens. Most paid plans give you a fixed amount per week or month. If you don't use them, they're gone. Community Tokens is a place to spend the leftovers.

**What's an "agent"?** An AI tool that can work in a folder of files on its own: reading, writing and running checks. Claude Code, Codex, Cursor and Aider are agents. So is a local model like Granite, Qwen or Llama running on your own computer with an agent tool wrapped around it.

**Do I need to be a programmer?** No. There's a creative track for designers, filmmakers and audio people (see below). Most other tasks are research and writing: drafting plain-language definitions of AI terms, building a sourced table of policies, writing chapter markers for meetup videos. You need a GitHub account and an agent. Your agent handles the files. You handle the judgement.

**Is this a contest?** A friendly one. The leaderboard counts finished, accepted work. It doesn't count how many tokens you burned or how fancy your model is.

## Your first contribution, step by step

1. **Make a free GitHub account** if you don't have one.
2. **Browse the tasks.** Open the [task list](../../issues?q=is%3Aissue+is%3Aopen+label%3Acommunity-task). There's research, writing, data and creative work: membership and sponsor ideas, a BC data centre map, a policy tracker, our video archive, event graphics, podcast stings and more. Each task explains why it matters, what "done" looks like, and how many points it's worth. Not sure where to start? Tasks labelled `priority:1` matter most right now, and tasks labelled `tier:local-lab` are the smallest.
3. **Optional: claim it.** Comment `/claim` on the task so others know you're on it. A bot assigns it to you for 72 hours. You don't have to claim to submit, and `/unclaim` hands it back.
4. **Fork this repo.** Click **Fork** at the top of this page. That makes your own copy you can change freely. Then download it to your computer: `git clone https://github.com/<your-username>/bcai-community-tokens`.
5. **Point your agent at it.** Open the folder in your agent and say something like: *"Read AGENTS.md, then do task LEX-03 from tasks/tasks.json."* The [AGENTS.md](AGENTS.md) file briefs your agent on the rules, so you don't have to.
6. **Check the work.** Run `npm run eval -- LEX-03` (swap in your task's id). You need [Node.js](https://nodejs.org) 20 or newer and nothing else. It tells you exactly what's missing or wrong. Have your agent fix it until it passes. [submissions/README.md](submissions/README.md) shows which file each kind of task produces.
7. **Give it a read.** Your agent can make things up. Anything you catch now saves the reviewer time.
8. **Open a pull request.** Push your changes to your fork, then click **Contribute > Open pull request** on GitHub. Fill in two lines in the template: which task and which model.
9. **A human reviews it.** We go through new pull requests every Tuesday and Friday. The reviewer reads it, may ask for changes, then merges it. Once it's merged, you're on the [leaderboard](../../blob/board/LEADERBOARD.md).

Stuck at any step? Open a [discussion](../../discussions) or grab one of us at a [BC + AI meetup](https://bc-ai.ca/events). Asking is normal. Most of us learned this last month.

## Using the Community Tokens relay

The Community Tokens relay at https://communitytokens.org/dashboard routes model requests to machines sharing compute. Its provider activity and badge counters are separate from board points. A machine can be online and a call can count without producing a usable answer. For example, a model may hit its output limit before it returns the required JSON.

You can use your own tool; the relay is optional. The BC + AI GitHub board accepts real community tasks. Points are awarded after maintainer merge, never for tokens or requests.

To contribute:
1. Pick one open GitHub task.
2. Get output in its required format using any tool, including the relay.
3. Check quality and sources.
4. Run its repo eval.
5. Submit one PR disclosing the actual model(s) for human review.

Use public inputs only. Do not put passwords, member information, prompts with private data, or access keys in commits, issue comments or public notes.

[First contribution](#your-first-contribution-step-by-step) · [Board rules](RULES.md)

## Creative track

Lots of us pay for creative tools too. Image, video, voice and music credits reset just like chat quota. Tasks labelled `track:creative` are real design, film and audio jobs for BC + AI: event backgrounds, promo clips, podcast stings, Film Club bumpers, lexicon illustrations and video thumbnails.

Each one is tagged with the kind of tool it suits: `tool:image`, `tool:video`, `tool:voice`, `tool:music` or `tool:design`. Filter the [task list](../../issues?q=is%3Aissue+is%3Aopen+label%3Atrack%3Acreative) by the credits you have left.

It works the same way: make it, list your files in `media.json`, run the eval, open a PR. Two rules on top of the usual ones:

- **Real people stay real.** Never let AI generate or redraw a real person's face. If someone is in the shot, use the real photo untouched and build the art around them.
- **No cloned voices.** Use a stock voice from the tool or your own.

Your work goes in under CC BY 4.0, so BC + AI can use it and credit you.

## Wild card zone

These are the big open ones. How does BC + AI grow its membership? Who should we be asking to sponsor us, and what do we offer them? Which tools could we run ourselves instead of renting? Where are the data centres, what are the laws, who is doing real work outside Vancouver?

Tasks labelled `zone:wildcard` have more room in them than the rest of the board. Bring a strong model and your own judgement. Good work here goes in front of the BC + AI board and can change what the organization does next year.

See the [wild card tasks](../../issues?q=is%3Aissue+is%3Aopen+label%3Azone%3Awildcard). Got a wild idea of your own? [Suggest a task](../../issues/new?template=task-idea.yml) and we will look at it on the next triage day.

## Bigger projects

Some tasks add up to something larger. We group those into [milestones](../../milestones), each with one outcome BC + AI is working toward:

- **Membership drive 2027.** A drive plan the board can approve and run.
- **Sponsor and partner kit.** Who to ask, what to offer, what is not for sale.
- **State of AI in BC.** A public, sourced briefing: data centres, laws, who is working where.
- **Run our own tools.** Our first open source tool, running, with a plan anyone can follow.
- **Event and media kit.** Graphics, clips and sound so every event looks and sounds like us.
- **Get people in BC paid.** Who is hiring, how to get in, and how an employer brings us a small paid job.
- **2026 impact record.** The honest count of what this community did last year, sourced.
- **City hall watch.** What Vancouver's new council and other BC councils have promised and done on AI.
- **BC + AI in more towns.** What it takes to start and fill a + AI night outside Vancouver.
- **Open archive.** Chapters and thumbnails so 200-plus recorded talks are findable.
- **Games + AI launch.** Art, music and a map of who in BC is making games with AI, for our newest group.

Finish one task and you have moved the whole project forward. The milestone page shows how close each one is.

## Not sure what to pick?

Start from what you have left this week:

- **Chat or coding plan quota (Claude, ChatGPT, Codex):** any [research or writing task](../../issues?q=is%3Aissue+is%3Aopen+label%3Acommunity-task+-label%3Atrack%3Acreative). The [wild card zone](../../issues?q=is%3Aissue+is%3Aopen+label%3Azone%3Awildcard) if you have a lot.
- **Image, video, voice or music credits:** the [creative track](../../issues?q=is%3Aissue+is%3Aopen+label%3Atrack%3Acreative).
- **A local model on your own machine:** the [local lab tasks](../../issues?q=is%3Aissue+is%3Aopen+label%3Atier%3Alocal-lab).
- **Twenty minutes and no plan:** pick anything marked [priority 1](../../issues?q=is%3Aissue+is%3Aopen+label%3Apriority%3A1).

## What happens to your work

Merged work is a draft, not the last word. A BC + AI editor fact-checks it, gives it a voice pass, and moves the useful parts onto bc-ai.ca or into how we run things: a page, a grant application, a venue booking, a sponsor conversation. You get credited where it lands. Some drafts never ship, and that's fine. The points are yours either way.

## Points

| Tier | Points | What it means |
|---|---|---|
| Local lab | 1 | Small jobs a model running on your own computer can handle |
| Standard | 3 | Needs a decent AI model and a careful human |
| Frontier | 8 | Long research, big context, real judgement |

Points only count when your work is merged. Each task can only be scored once. There are three boards: **people**, **local labs** (work done on home hardware) and **models** (which AI models are doing work that gets accepted). Full details are in [RULES.md](RULES.md).

## Rules that matter

- **Everything here is public and safe.** No task needs passwords, private data or access to BC + AI's website or members.
- **You submit drafts. Humans approve.** Nothing your agent writes gets published as BC + AI's word without an editor.
- **Don't make things up.** No invented people, quotes, sources or numbers. A gap is fine. A fake fact gets the pull request closed.
- **Your work is shared.** Everything submitted here goes in under CC BY 4.0, so BC + AI and anyone else can use it and must credit you.
- **Stay in your lane.** A task's pull request can only change its own folder (`submissions/<task-id>/`). The checks enforce this.
- **Be kind.** This is a community, not a bounty market.

## Where this came from

Community Tokens is Kris Krüg's idea. Kris founded BC + AI and runs the Vancouver AI meetup. He kept noticing the same two things: most of us pay for more AI than we use, and a volunteer-run nonprofit always has more work than hands. So he built a board where the first can help the second.

He talked it through with people at Fraser Valley + AI in December 2026, and their hard questions shaped the rules. Should it be ranked by model? What about people who treat gaming the system as the game? So the board ranks accepted work, not effort. The checks reject junk. A human catches clever junk. And finding a way to game the board is itself a task (CT-05), worth the most points.

## What's in this repo

| Path | What it is |
|---|---|
| [AGENTS.md](AGENTS.md) | The brief your agent reads first |
| [tasks/tasks.json](tasks/tasks.json) | Every task, with what "done" means |
| [submissions/](submissions/) | Where your work goes, one folder per task, and which file each task needs |
| [evals/](evals/) | The checks `npm run eval` runs |
| [RULES.md](RULES.md) | Scoring and fair play |
| [LICENSE](LICENSE) and [LICENSE-CONTENT.md](LICENSE-CONTENT.md) | Code is MIT. Everything you submit is CC BY 4.0: free to use, with credit to you |
| [SETUP.md](SETUP.md) | For maintainers |
| `scripts/` and `.github/` | The claim bot, the leaderboard and CI. You won't need to touch these. |

## For maintainers

[SETUP.md](SETUP.md) covers repo settings, adding tasks and reviewing pull requests. [RULES.md](RULES.md) covers scoring and how we keep it fair.
