# SEO-02: Find pages that mention BC + AI but don't link to bc-ai.ca

## What I did

Searched for public pages that mention BC + AI, Vancouver AI, or a BC + AI community program and checked their link status to bc-ai.ca. Found 15 pages with missing or incorrect links.

## Gaps and doubts

- Several event aggregator pages (thinkcam.ca, hiddenevents.online, allai.events, aiwhatson.com, belong.events) only link to the Luma event page, not to bc-ai.ca directly. These could be updated to link to the canonical BC + AI event page.
- The old domain vancouver.bc-ai.net still resolves and serves content but should be updated to point to the current bc-ai.ca domain.
- Some meetup.com groups (Vancouver AI Developer Group, Vancouver Enterprise AI, Vancouver AI/ML/CV Meetup) don't mention or link to BC + AI at all, even though they're in the same community space.
- The aistartupquest.com Vancouver AI Startup Map lists 14 AI companies but doesn't link to BC + AI as a community resource.
- I could not find a clear way to contact site owners to ask for link updates, as per the task spec this is research only.

## Method

1. Searched for "BC + AI", "Vancouver AI", "bc-ai.net" across various platforms
2. Fetched each candidate page and verified the link status to bc-ai.ca
3. Excluded pages that already link to bc-ai.ca correctly
4. Kept only pages with linkStatus of no-link, links-old-domain, or links-other-page

## Count

- no-link: 10 pages
- links-other-page: 3 pages (links to Luma event page)
- links-old-domain: 1 page (vancouver.bc-ai.net)
- links-correctly: 4 pages (excluded from rows)

Total rows with incorrect or missing links: 15