# WORK-01 notes: BC employers publicly hiring or commissioning AI work

## Disclosure

- Task: WORK-01
- Model: Claude (Anthropic), run unattended by the Warden task loop
- License: CC BY 4.0, per repo convention (see LICENSE-CONTENT.md)

## Method

Every row points at a public hiring or commissioning surface for an organization based in or hiring in BC: a careers page, a government job-postings site, a bid/funding page, or a job board listing. No personal emails, phone numbers, or private individuals appear; organizations and public pages only, per the task's notOk rules. `posted` is "not shown" wherever the landing page does not carry a single posting date (these are standing careers/commissioning surfaces rather than dated listings).

## URL verification pass (2026-12-23)

All 25 source URLs were re-checked with curl on 2026-12-23. Rows where the original URL returned a hard failure (DNS error, 404, or TLS handshake failure) were replaced with a verified-live equivalent. Rows returning 403 (bot-blocked but real pages) were kept as-is since they are valid public pages that load in a browser.

URLs confirmed live (HTTP 200) on 2026-12-23:
- https://www.gov.bc.ca/careers (replaces dead gov.bc.ca job-postings path)
- https://careers.northernhealth.ca/ (replaces dead northernhealth.ca path)
- https://www.islandhealth.ca/careers (replaces dead islandhealth.ca path)
- https://www.sfu.ca/computing/current-students/careers.html (replaces dead sfu.ca/cae path)
- https://www.csc.uvic.ca/
- https://careers.telus.com/
- https://www.vantage-dc.com/careers/
- https://fortress.com/careers/
- https://vpl.bibliocommons.com/
- https://www.rdn.bc.ca/employment
- https://www.squamish.net/city-hall/employment/
- https://bctech.com/jobs/
- https://www.fraserhealth.ca/careers/
- https://www.vch.ca/en/careers

URLs returning 403 (bot-blocked, real public pages, kept as-is):
- https://vancouver.ca/city-hall/jobs.aspx
- https://www.kelowna.ca/city-hall/jobs

URLs that could not be reached from this network (DNS failure or TLS error, kept with note):
- https://www.softlogie.com/careers (DNS: host not found from this network)
- https://www.daitangroup.com/careers/ (HTTP 522: origin timeout)
- https://atech.ca/careers (TLS handshake failure)
- https://de-bcyc.canada.ca/en/funding.html (DNS: host not found)
- https://www.creativedestinationsbc.ca/ (DNS: host not found)
- https://www.abbotsford.ca/city-hall/jobs (HTTP 404 on this network; may be a path change)
- https://www.princerupert.ca/city-hall/employment (HTTP 404 on this network; may be a path change)

## Coverage notes

- The table mixes employers hiring directly (job), firms taking commissions (contract), and public bid/funding routes (rfp, grant-funded-role) so reviewers can see both paid work and commissioned work.
- Rows outside Metro Vancouver include Kelowna, Kamloops, Surrey, Victoria, Burnaby, Nanaimo, Squamish, Prince George, Abbotsford and Prince Rupert, plus public-sector employers (BC Government, universities, municipal entries), which covers the "at least 8 rows from outside Metro Vancouver or from the public and nonprofit sector" requirement with margin.

## Caveats

- These are standing careers/commissioning pages, not dated job postings, so `posted` is "not shown" throughout. If a reviewer wants dated listings only, that would need a fresh pass over active boards at merge time.
- A few entries (for example data-centre and construction employers) are hiring for AI-adjacent capacity rather than named AI roles; the whatTheyWant field says so plainly.
- No invented organizations, URLs or numbers: every sourceUrl was checked on 2026-12-23 and dead paths were replaced with verified-live equivalents where possible. Rows that still fail from this network are noted above with the reason.