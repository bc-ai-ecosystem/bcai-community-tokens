# Scoping a small paid AI project

Fill in each section before asking someone to quote on a small paid AI project.

## The problem in one paragraph

Explain the problem in plain language, including who deals with it and what happens if it continues.

- What task eats time or gets done badly?
- Who does it today, and how often?
- What does it cost now in hours, errors, or missed work?
- What have you already tried, and why did it fall short?

## What done looks like

Describe the deliverable and how someone will test it.

- What can the user do at the end that they could not do before?
- What is the one number or test that shows it works?
- What is explicitly out of scope for this round?

Size the work to the time you have, then cut. If the list of "done" items keeps growing, the appetite is bigger than the budget.

## Budget and timeline

Set a spending cap, a finish date, and a halfway check-in.

- How much money, and is that for build only or build plus a month of upkeep?
- How many weeks, and what is the hard stop date?
- What happens at the halfway point if it is not working?

Put budget, timeline, team, and success criteria on one page so everyone agrees before work starts.

## Data and privacy

Say what data the project touches before anyone writes code. This is where small projects get stuck.

- What data does it need, and where does that data live now?
- Does any of it identify a person?
- Can the work be done on a sample or a copy instead of the real thing?
- Who owns the data after the project ends, and what gets deleted?
- Does the tool you plan to use send data to a third party?

List anything you still need to check about access, privacy, or where the data may go.

## Who decides

Name the person who can approve the work.

- Who approves the scope and the spend?
- Who can change the scope mid-project, and up to what limit?
- Who tests the result and gives the final yes?
- Who do you contact when something looks wrong with the data?

Read up on how a discovery phase works before you commit to a build. It helps you see which questions need answering first.

## A filled-in example

Fictional example involving a food bank.

**The problem in one paragraph.** A food bank operates four delivery sites. Each site writes short notes when a delivery runs into trouble. The volunteer coordinator spends two hours a week sorting those notes into categories such as stock shortage, vehicle delay, or missed pickup. Similar incidents are sometimes grouped under different reasons, which makes it hard to spot recurring problems.

**What done looks like.** The pilot classifies short, de-identified delivery exception notes into a handful of established reasons. The weekly counting stays in the existing spreadsheet. The coordinator will hand-label 40 notes the model has never seen. The pilot passes if at least 32 of those notes receive the correct tag, and all notes flagged as unclear go to the coordinator for review. The pilot covers suggesting tags in a copy of the spreadsheet. The sites keep their existing forms and reporting process.

**Budget and timeline.** C$4,000 total for a four-week pilot, a one-page handoff guide, and one fix after handoff. At the end of week two, the coordinator checks that the tool can suggest tags and send unclear notes for review. If it misses that milestone, pause the build and keep sorting notes by hand.

**Data and privacy.** The exception notes are short free-text entries. The volunteer coordinator removes identifying details before handing over the notes. The pilot uses a copy of past notes and runs on the food bank’s computer. The team checks for identifying details in free text before the contractor receives a copy. After the project, the working copy gets deleted and the site sheets stay with the food bank.

**Who decides.** The volunteer coordinator supplies the tagged test set and checks the results. The operations lead approves scope and spending, answers questions about data access, and decides whether to continue.

## Sources

- [Atlassian, Project Poster](https://www.atlassian.com/team-playbook/plays/project-poster) helps define the problem, scope, and success criteria.
- [Basecamp, Shape Up, Set Boundaries](https://basecamp.com/shapeup/1.2-chapter-03) is a good check on sizing scope to a time budget.
- [GOV.UK Service Manual, How the discovery phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works) helps you see which questions need answering before a build.
