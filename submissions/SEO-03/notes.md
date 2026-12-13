# SEO-03: Map 40 real questions people ask about AI in BC to bc-ai.ca pages

## What I did

Collected 42 real, publicly askable questions about AI in BC from Reddit threads (r/britishcolumbia, r/vancouver, r/askvan, r/VancouverJobs, r/ClaudeAI, r/VancouverStartup, r/SmallBusinessCanada, r/learnmachinelearning, r/AI_Agents, r/CanadaJobs, r/BCpolitics, r/ControlProblem), the BC AI site's own FAQ, and roundup pages. Each row records the question, the public page it came from (sourceUrl), the bc-ai.ca page that answers it or the word "gap", and the date I accessed the source.

All source URLs are public pages. Nothing is quoted from private groups or behind a login. The questions are the ones people actually asked, phrased as asked.

## The five biggest gaps

1. **Career and job-search questions in AI have no matching page.** The largest cluster of real questions is "how do I get an AI job in Vancouver / Canada": where to look, how hard is the market, what do employers want, how to transition in from a non-technical background. bc-ai.ca has certification pages but no "getting an AI job in BC" page that answers these directly. This is the single biggest gap in the table.

2. **Learning-path questions for non-coders.** Many people ask how to learn AI without the ML/Data Science path, or how to go from zero to building agents and automation. Local AI Fundamentals and AI Upgrade exist, but nothing maps the beginner questions ("how long to become job-ready", "what order to learn in") to a named BC pathway.

3. **Small business AI questions are almost entirely unmatched.** BC business owners are asking, publicly, what to automate first, whether AI agents work, what things cost, and whether AI replaces bookkeepers. bc-ai.ca has no small business page. The Applied & Industrial AI community is still forming, so there is no page to point at yet.

4. **AI in education is a live, loud BC conversation with one adjacent page.** Vancouver and Surrey school districts, parents in r/askvan and r/britishcolumbia, and BC teachers are actively asking about AI in classrooms. The ED + AI community page is the only close match; there is no dedicated page answering the parent questions ("should my child use AI at school", "what is the district actually doing").

5. **Data-centre questions are well covered but scattered.** The public-compute project, the data-centre motion analysis, and the civic voter guide cover these, but people asking on Reddit ("is there enough power", "who owns them", "can we stop them") would benefit from one entry point that gathers the answers. The five-questions page is close to that but is framed as a draft rather than a plain answer.

## Method

1. Searched Reddit, Q&A sites and BC news/aggregator pages for AI questions with a BC or Vancouver angle.
2. Verified each source URL loads and contains the question or a faithful paraphrase of it.
3. Checked bc-ai.ca for a page that answers the question; where nothing fits, marked the row "gap".
4. Deduplicated by sourceUrl since the eval rejects duplicate sources.

## Count

- Rows in rows.json: 42
- With a matching bc-ai.ca page: 20
- Marked gap: 22

## Gaps and doubts

- Some Reddit questions are from general AI subreddits rather than BC-specific ones; I kept them only where the question has a BC/Vancouver angle or the thread discusses BC.
- A few source URLs are roundup pages (threndle.ai, landthatrole.com, adecco.com, vectorinstitute.ai) that collect many questions; I picked the one question that best represents the page.
- "gap" means I could not find a bc-ai.ca page that honestly answers the question. Some of these may deserve a new page rather than a tweak to an existing one.