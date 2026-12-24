# DATA-04 notes

## What this is

33 data centre sites and projects in BC, as of 2026-12-24. By status: 24 operating, 2 under construction, 2 approved, 3 proposed and 2 unknown. This was built from scratch. No rows were reused from earlier submissions.

Each `sourceUrl` is a page from the operator, a city, a developer, a lender or a company news release. Some rows also have an extra field, `supportingUrls`, for a second page that carries part of the claim. News stories were used only to look for conflicts, and are linked below.

## How to read powerMW

Do not add this column up. The numbers measure different things.

- Some are site power (IREN, DMG). Some are critical IT load or design capacity (eStruxture VAN-3, Hut 8). Many operators do not say which.
- Some are planned, not built: Hillside AI Centre, 111 East 5th, 150 West Georgia, Skeena and Uniserve VAN-2.
- Skeena's 300 MW is a long-term target with no secured power.
- UVic says "almost 1 megawatt". The row says 1.
- 9 rows say "not published". That means no figure for that site was found on the pages opened.

## Conflicting or stale status

- **Bell Merritt (unknown).** Bell said on March 25, 2026 that it was expected online in the coming weeks. [The Tyee](https://thetyee.ca/News/2026/07/20/BC-Communities-Plot-How-Tame-Data-Centres/) still called it "soon-to-open" in July. A later Daily Hive story said developer True North now has data centres in Kamloops and Merritt. [HIVE](https://www.hivedigitaltechnologies.com/news/hives-buzz-hpc-signs-350-million-ai-cloud-services-agreement-with-investment-grade-enterprise-customer/) said a customer cluster there would be operational later in 2026. No Bell statement that it opened was found.
- **eStruxture VAN-3 (unknown).** The operator markets capacity now, but its page says carriers "will be on site" and certifications are planned. The City of Burnaby listed an $8.5 million alteration permit in September 2025. No opening notice was found.
- **TELUS Kamloops.** The existing data centre is operating. No notice was found that the AI Factory expansion has opened.
- **111 East 5th and 150 West Georgia.** TELUS named both as its sites in May 2026. In November 2026 [Daily Hive](https://dailyhive.com/vancouver/telus-westbank-vancouver-ai-data-centre-partnership-changes) reported that TELUS had left both. The rows name Westbank and no operator.
- **150 West Georgia (approved).** "Approved" means the zoning allows bulk data storage. No development permit for the data centre was found. The site is being marketed to others, so it may not go ahead as described.
- **DMG Christina Lake.** The row is "operating" for the Bitcoin mine. The AI conversion is not finished. DMG says the zoning is approved. [Mugglehead](https://mugglehead.com/dmg-blockchain-plans-ai-data-centre-conversion-at-christina-lake/) reports the regional district says the site does not comply with zoning and lacks a building permit for past work.
- **IREN.** These began as Bitcoin mines and are moving to AI. [CKPG](https://ckpgtoday.ca/2026/05/19/iren-expands-data-centres-in-prince-george-and-mackenzie/) reported in May 2026 that Mackenzie buildings were still being readied for GPUs.
- **Uniserve VAN-2.** On December 15, 2026 [Uniserve](https://uniserve.com/about/newsroom/press-coverage/uniserve-brings-four-nvidia-b300-servers-into-customer-service-at-vancouver-data-centre) said AI servers were running at "its Vancouver data centre" without saying which one. It may be VAN-2 or an older site. Only VAN-2 has a row.
- **Upper Nicola.** The [Merritt Herald](https://www.merrittherald.com/upper-nicola-indian-band-vote-yes-on-welcoming-one-of-the-countrys-largest-ai-data-centres/) reported a 98 to 33 member vote in favour in July 2025, and two modules of 148 MW each. No Bell or Band page opened gives that number, so the row says "not published".
- **UBC.** The service page is undated and calls the building "new". It may be old.

## Same building, separate rows

- 555 West Hastings (Harbour Centre) has Cologix VAN1, Cologix VAN5 and eStruxture VAN-2. Each operator lists them as separate facilities. The Spencer Building is next door.
- Cologix VAN5 shows both 1.6 MW and 6.23 MW on one page. The row uses 1.6, which matches the spec sheet.
- Hut 8 says VAN1 and VAN2 are two downtown sites, but its VAN2 page also gives VAN1's address in one answer. VAN2 may be a duplicate.

## Left out

No primary source could be opened for these, or the site could not be confirmed:

- Cologix VAN6 on Cornett Road and a TrueNorth project on Lougheed Highway, both in Vancouver. The City pages returned 404.
- A second 26 MW Bell site in Kamloops. Bell announced it in May 2025, but its current page does not list it.
- Kelowna Mountain, and the CedarCore proposal near Prince George. News coverage only.
- Conifex sites that were refused power. Search results only.
- iTel, Rogers, Canadian Web Hosting and other names seen only in directories or on an undated map.
- The BC government's Kamloops hosting site, which appears to be the Equinix KA1 building.
- Surrey and Richmond. No facility could be confirmed in either city. That does not mean there are none.

## Checks

Every `sourceUrl` and `supportingUrls` page was opened on 2026-12-24. Several sites block automated reading (datacentermap.com, Castanet and the Vancouver council site), so council reports there were not checked.
