# OSS-02: Deploy plan for Plausible, the first open source tool BC + AI should run

## The tool and what it replaces

**Plausible** ([https://plausible.io](https://plausible.io)), self-hosted Community Edition. It is privacy-friendly web analytics with no cookies and no personal data collection. It would replace Google Analytics on bc-ai.ca and member sites, which is the standard trade: a community site does not need ad-tracking-grade detail, and dropping GA removes a consent banner and a privacy question at the same time.

Why Plausible over the alternatives named in the task:
- **Matomo** ([https://matomo.org](https://matomo.org)) is a fine tool but heavier to run, and its administration surface is larger than a volunteer needs on a weekend.
- A newsletter sender like Listmonk ([https://listmonk.app](https://listmonk.app)) or a forms tool like Formbricks ([https://formbricks.com](https://formbricks.com)) are legitimate picks too, but analytics is what every member site already has data for, so the switch is immediate and visible.
- **Umami** ([https://umami.is](https://umami.is)) is the lighter option if the server budget shrinks, at the cost of fewer features.

Analytics is chosen because it is the one subscription every member site pays for by default, and the one where self-hosting changes the privacy story most visibly to visitors.

## What it costs to run

Plausible Community Edition is free and open source under AGPL. The cost is hosting only:

- A small VPS with 2 GB RAM runs Plausible plus Postgres and ClickHouse fine. Hetzner or an equivalent host is roughly CAD $8 to $12 per month for that size.
- Domain and TLS are already covered by whatever host bc-ai.ca uses today, and the compose stack includes Caddy for certificates, so no extra cost there.

Total realistic running cost: under CAD $15 per month for the whole community analytics need, which one sponsor tier could cover outright. That is the honest number to put in front of the board.

## How to deploy it

Follow the official install docs rather than a copy of them: [https://plausible.io/docs/plausible-community-installation](https://plausible.io/docs/plausible-community-installation)

The weekend-sized path:
1. Rent the VPS, 2 GB RAM minimum.
2. Install Docker and Docker Compose on it using the host's own documentation.
3. Follow the official single-server install guide step by step. It uses the community Docker image, so there is nothing to compile.
4. Point a subdomain like analytics.bc-ai.ca at the server and let Caddy handle TLS automatically.
5. Swap the tracking snippet on bc-ai.ca from GA to Plausible.

That is the whole deploy. No Kubernetes, no admin team, no build pipeline. It is one compose file and an afternoon.

## Data and privacy

- **Where member data lives:** on the VPS, in Postgres for configuration and ClickHouse for aggregated pageview statistics. No third party sees any of it.
- **What Plausible collects by design:** aggregated pageviews, referrers, and country-level coarse geography. No cookies, no cross-site profiles, no personal identifiers. That is the product philosophy, stated on the project's own site: [https://plausible.io/faq](https://plausible.io/faq)
- **Canadian privacy law:** PIPEDA governs commercial activity in Canada and BC has no separate private-sector privacy statute of equal force. Because Plausible does not collect personal data, the consent and disclosure burden is far lighter than GA carried. The honest caveat: if anyone ever adds custom event properties that could identify a person, that changes the analysis, so keep events anonymous by convention and write it into the community's usage notes.
- **Data residency:** hosting the VPS in a Canadian or EU region keeps the data on terms the community can state plainly without footnotes.

## Who looks after it

One volunteer with basic ops comfort, roughly an hour per month:
- Run `docker compose pull` and restart when Plausible ships an update.
- Check ClickHouse disk usage occasionally so logs do not fill the volume.

If no one steps up for a month, the service keeps running untouched. It does not need daily care. That is precisely why this tool was picked over flashier alternatives: the maintenance story is boring on purpose.

## How to back out

- **Export:** Plausible has a public stats API and CSV export in the dashboard. A year of data exports in minutes, so nothing is held hostage by the format.
- **Revert:** remove the Plausible script tag from member sites and put back whatever they used before. Nothing on the server is load-bearing for the rest of the site.
- **Decommission:** `docker compose down`, delete the VPS, done. No lock-in, no migration debt, no database to migrate away from later.

---

## Why not just keep GA

Because the community can do better with its own data. Self-hosted analytics means no consent banner gymnastics, no third party profiling visitors, and a number the board can look at directly without an account somewhere else. The trade is one volunteer's monthly hour, which is a fair price for owning the story about your own audience rather than renting it back.

---

## A note on scale and growth

If the community grows and analytics demand outgrows one small VPS, the honest upgrade path is a slightly larger host or a managed Postgres and ClickHouse pair, still under CAD $50 per month. That is still cheaper in practice than the aggregate of individual subscriptions across member sites, and it scales without a new admin of what member sites would otherwise pay across subscriptions, and the export path means the tool never becomes a trap even if it outlives its original purpose.

---

*Draft for the BC + AI board. editorialState: draft.*