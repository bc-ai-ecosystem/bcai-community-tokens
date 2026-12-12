# CT-06 Notes

## What I did

Listed 17 funding programs the BC + AI Ecosystem Association could apply to in 2027: 5 federal, 4 provincial, 5 municipal, 2 foundation, 1 corporate. Rows are sorted strongest fit first. Every amount, date, status and eligibility rule was checked against the text of the funder's own page on 2026-12-11; anything the page does not state is written as "not stated" or `unknown`.

Where the main page left something out, a linked page on the same official site supplied it:

- Canadian Heritage amounts: https://www.canada.ca/en/canadian-heritage/services/funding/multiculturalism-anti-racism/events/application-guidelines.html
- Community Gaming Grants amounts and eligibility: https://www2.gov.bc.ca/gov/content/sports-culture/gambling-fundraising/gaming-grants/community-gaming-grants
- Island Coastal Economic Trust region: https://islandcoastaltrust.ca/our-region/
- Mitacs rolling intake and partner rules: https://www.mitacs.ca/discover-not-for-profit/ and https://www.mitacs.ca/programs-resources/partner-organization-eligibility/

BC + AI is not a registered charity: the CRA List of Charities has no match for "BC AI Ecosystem", and no "BC + AI" entry among the 51 near-matches (searched 2026-12-11). Programs open only to registered charities or qualified donees are left out.

Each row has an extra `status` field so the "open or recurring" rule is easy to check:

- `open`: taking applications now, or on a posted window that runs into 2027.
- `announced`: the funder has posted that a 2027 intake is coming.
- `recurring`: the page describes a yearly or repeating intake, but no 2027 date is posted.

## Deadlines

`deadline` is an ISO date only where the official page states it for the next intake, and `rolling` only where the page says intake is continuous or rolling. Pages that give a yearly pattern without a year (PromoScience, Community Gaming Grants, Surrey Council Initiatives Fund) are `unknown`, with the pattern in `fit`. Close dates: Abbotsford 2027-01-31, Real Estate Foundation 2027-02-02, Canadian Heritage 2027-02-24, Township of Langley 2027-02-28, Burnaby 2027-03-01, CIRA 2027-03-10.

## Worth a manual check

These sites block automated visitors (a Cloudflare bot check, also in a headless browser), so nothing from them is in the table:

- City of Kelowna grants (no BC + AI chapter there yet).

CIRA's site blocks automated visitors too; the CIRA row comes from its official pages read by hand in a browser on 2026-12-11 (https://www.cira.ca/en/grants/how-apply/ and https://www.cira.ca/en/what-we-fund/). Its FAQ adds that about 15% of applications are funded, late applications are not accepted, administration costs are capped at 15% of the request, and letters from the applicant's own staff or board do not count. The pages read do not state a grant amount.

Also unconfirmed:

- Burnaby Community Grants: the amount is in the Community Grant Policy PDF, which could not be read as text.
- Canada Council Artistic Creation: amounts sit on the application portal, not the public page.
- Abbotsford: whether the FV + AI chapter counts as "based in the Fraser Valley" when the society's registered office is in Vancouver.
- BC Hydro Community Grants: eligible, but no 2027 intake is posted yet ("check back early 2027").

## Checked and left out

Closed with no next intake posted: Canada Summer Jobs (2027 intake closed 2026-12-03), New Horizons for Seniors, Digital Citizen Contribution Program, Celebrate Canada, Canada Service Corps, Canada Council Digital Strategy Fund, PacifiCan Regional Innovation Ecosystems, BC Inclusive Communities Grants, Inspirit Foundation, Internet Society Foundation, Mozilla Foundation, Google.org, Comox Valley Regional District grants, Richmond and New Westminster community grants.

Closed or not verifiable on recheck:

- City of Vancouver Social Innovation Project Grants (https://vancouver.ca/people-programs/social-innovation-project-grants.aspx) and Social Responsibility Fund Community Grant Program (https://vancouver.ca/people-programs/social-responsibility-fund-community-grant-program.aspx): both closed when read by hand in a browser on 2026-12-11 (vancouver.ca blocks automated visitors). These are the two City community services grants that could fit BC + AI; the rest of the City's list covers childcare, housing, homelessness, food and capital. Worth watching for 2027 rounds.
- Vancity Community Branch Grants (https://www.vancity.com/about/impact/grants/branch): "now closed for 2026", no 2027 intake posted. Requests up to $10,000; not-for-profits are eligible. Worth watching for a 2027 round.
- Vancity Systems Transformation Grants: "Proposals are by invitation only." Contact communitypartnerships@vancity.com if the work aligns.
- Comox Valley Community Foundation Community Enrichment Grants: the 2026 window closed September 25, 2026 and no next intake is posted. It also needs a registered charity partner.
- FortisBC Community Investment Program: the page body could not be read word for word and the request form returned an error, so amounts and eligibility are unconfirmed.

Not a fit or not eligible:

- Wikimedia Rapid Fund: open to individuals, groups and organisations from the Wikimedia movement, which BC + AI is not.
- Registered charities or qualified donees only: TELUS Community Boards, AWS Imagine Grant.
- Individuals and informal groups only: Vancouver Foundation and Comox Valley Neighbourhood Small Grants, Abbotsford Neighbourhood Small Grants.
- Wrong scope: Local Festivals (needs a prior edition and an arts or heritage focus), CRD Arts Project Grant (arts mandate, capital region), Creative BC and Innovate BC (companies), Island Coastal Economic Trust capital streams (physical space), Northern Development Initiative Trust (northern BC).
- B.C. Employer Training Grant: covers the society's own paid staff only, and the page still says the 2024/25 budget is fully allocated.
- City of Victoria and City of North Vancouver grants: both need activity in that city, and BC + AI has none there.

Not verified on an official page in the time spent: AI Compute Access Fund, Community Services Recovery Fund, Canada Media Fund, Patrick J. McGovern Foundation, BMO, RBC Foundation, Coast Capital, Lush, Microsoft, Langley and Fraser Valley community foundations.
