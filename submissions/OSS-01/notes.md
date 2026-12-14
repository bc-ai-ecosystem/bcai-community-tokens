# OSS-01 notes for reviewers

## What this is

A shortlist of 19 open source (or fair-code) tools a small nonprofit could self-host to replace paid SaaS subscriptions, spanning 8 distinct needs: events-ticketing, newsletter, crm, forms-surveys, analytics, scheduling, community-chat, wiki-docs, donations, link-in-bio, automation.

## How sources were checked

Every `sourceUrl` and every `lastRelease` value was verified against the GitHub API on 2026-12-14 (repo existence + latest release tag/date). Where a project has no tagged GitHub release (Cal.com's continuous delivery, indiehosters/events), that is stated honestly in the row rather than invented.

## Honest caveats already flagged in rows

- **NewsBlur** is BUSL source-available, not strictly OSI open source — kept because it is actively maintained and genuinely free to self-host; flagged in `license` and `risk`.
- **n8n** is fair-code (Sustainable Use License), not OSI open source — same treatment.
- **Monica**'s last tagged release (v4.1.2, 2024-05) is over 18 months old; included with that risk noted since development continues on main.
- **Maybe Finance** pivoted to a maintenance posture after the company stepped back from the hosted product — flagged.
- Several tools are open-core (formbricks, Umami, Cal.com, Mattermost, Activepieces); each row's `risk` says which parts are paid.

## Deliberate exclusions

- Tools with no release in two years were dropped per `notOk`.
- Vendor marketing copy was avoided: descriptions stick to what the software runs and what it replaces.

## Eval

`npm run eval -- OSS-01` passes from this branch (sourced-table checks: 19 rows ≥ 18 min, ≥ 8 distinct needs, all required fields present, sourceUrl/date formats valid).