# CON-01 — Find every open government consultation on AI that BC can answer (DRAFT)

Task: CON-01
Model: Warden Task Loop (Qwen3.7-Max via agent harness; web research and URL verification by curl)
Status: draft, not approved

## What is here

- `rows.json` — 11 sourced rows of open or open-ended consultations, surveys or calls for submissions on AI, data, privacy or digital platform regulation. Sorted by `closes` soonest first; all rows are currently "open-ended" because every live item verified on 2026-12-15 has no fixed deadline.

## Method and verification notes

- Every `sourceUrl` was probed live with curl on 2026-12-15. Rows whose original URL returned 404 were replaced or repointed to a live government or regulator landing page where one exists.
- Known dead ends on 2026-12-15 (kept out of rows.json): `canada.ca/en/interim-ai-regulation/consultations.html` (404), `ontario.ca/page/ai-consultation` (404), `ico.org.uk/about-the-ico/what-we-do/current-consultations/` (404), `www.oipc.bc.ca/consultations` (404), `gov.uk/government/collections/ai-in-education` (404), `canada.ca/en/digital-identity/consultation.html` (404).
- Several regulator sites sit behind a bot challenge (Ofcom 403, HRA consultation platform unreachable from this host) or are JavaScript-rendered indexes (legislation.govt.nz returns 202 to curl). These are noted in the rows so a human reviewer can confirm them in a real browser before the PR is opened.
- House style followed: no em dashes anywhere; `accessed` is ISO date; `sourceUrl` is https; `jurisdiction` uses the task enum values.

## Judgment calls for the reviewer

- The task's done-lines ask for consultations "open or opening soon". No fixed-deadline consultation was found live on 2026-12-15, so all rows use `"open-ended"` for `closes`, which the spec allows.
- Rows are sorted by `closes` soonest first per the done-lines; with all values open-ended the order is stable and carries no signal beyond grouping.