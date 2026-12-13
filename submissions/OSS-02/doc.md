# OSS-02: Deploy plan for Plausible, the first open source tool BC + AI should run

## The tool and what it replaces

**Plausible** (https://plausible.io), self-hosted. It is privacy-friendly web analytics with no cookies and no personal data collection. It would replace Google Analytics on bc-ai.ca and member sites, which is the standard trade: a community site does not need ad-tracking-grade detail, and dropping GA removes a consent banner and a privacy question at the same time.

Why Plausible over the alternatives named in the task:
- **Matomo** is heavier to run and its UI carries more configuration surface than a volunteer needs.
- A newsletter sender (Listmonk) and a forms tool (Formbricks) are fine picks too, but analytics is what every member site already has data for, so the switch is immediate and visible.

## What it costs to run

Plausible Community Edition is free and open source (AGPL). The cost is hosting only:

- A small VPS with 2 GB RAM runs Plausible plus Postgres and ClickHouse fine. Hetzner or equivalent is roughly CAD $8-12/month.
- Domain and TLS are already covered by whatever host bc-ai.ca uses today.

Total realistic running cost: under CAD $15/month for the whole community, which one sponsor tier could cover outright.

## How to deploy it

Follow the official install docs, not a copy of them: https://plausible.io/docs/plausible-community-installation

The weekend-sized path:
1. Rent the VPS (2 GB RAM minimum).
2. Install Docker and Docker Compose on it.
3. Follow the official "single server" install guide step by step. It uses the community Docker image, so there is nothing to compile.
4. Point a subdomain like `analytics.bc-ai.ca` at the server and let Caddy (included in the compose stack) handle TLS.
5. Swap the tracking snippet on bc-ai.ca from GA to Plausible.

That is it. No Kubernetes, no admin team. The whole thing is one compose file.

## Data and privacy

- **Where member data lives:** on the VPS, in Postgres (config) and ClickHouse (aggregated pageview stats). No third party sees it.
- **What Plausible collects:** aggregated pageviews, referrers, countries at a coarse level. No cookies, no cross-site profiles, no personal identifiers by design.
- **Canadian privacy law:** PIPEDA governs commercial activity; BC has no separate private-sector privacy statute of the same force. Because Plausible does not collect personal data, the consent and disclosure burden is far lighter than GA's. The honest caveat: if anyone ever adds event properties that could identify a person, that changes the analysis, so keep events anonymous by convention.
- **Data residency:** a Canadian-hosted VPS (or at least a EU/CA region) keeps the data on terms the community can state plainly.

## Who looks after it

One volunteer with basic ops comfort, roughly an hour a month:
- `docker compose pull` and restart when Plausible ships an update.
- Watch disk usage in ClickHouse once in a while.

If no one steps up for a month, the service keeps running untouched. It does not need daily care. That is the point of picking a boring tool.

## How to back out

- **Export:** Plausible has a public stats API and a CSV export in the dashboard. A year of data exports in minutes.
- **Revert:** remove the Plausible script tag from member sites and put back whatever they used before. Nothing on the server is load-bearing for the rest of the site.
- **Decommission:** `docker compose down`, delete the VPS, done. No lock-in, no migration debt.

---

*Draft for the BC + AI board. editorialState: draft.*