# CIV-01 notes: Vancouver's mayor and council on AI

## Disclosure

- Task: CIV-01
- Model: Claude (Anthropic), run unattended by the Warden task loop, for the first version
- Revision: every row was rechecked against its source and most were rewritten on 2026-12-24 with Claude Opus 5.6, in a maintainer's session
- License: CC BY 4.0, per repo convention (see LICENSE-CONTENT.md)

## How the rows were checked

- `accessed` is the day the page was opened. `date` is the day the thing happened, not the day of a news story about it.
- council.vancouver.ca and vancouver.ca return 403 to scripts. For those records we opened the Internet Archive copy of the City's own file and linked to that copy. The live City addresses are listed below.
- Party promises come from the party's or candidate's own site.
- No vote rests on a news story. News was used to find records and to cross-check them.
- "No action found" means none was found in the records we could open. It does not prove there was none.

## A person should confirm these in a browser

1. **December 16, 2026 committee meeting (row 2).** We could not open the agenda or minutes. Check whether the AI use motion was heard, moved to a later date or withdrawn, and update the status. Our row says `introduced`, which is what the November 17 minutes support. A search engine summary of the agenda did not list the motion. That is a lead, not evidence.
   https://council.vancouver.ca/20261216/cfsc20261216ag.htm
2. **Status of the data centre work (row 1).** A finance memo dated December 9 is titled "Status of 2026 New Council Motions". We saw its title on the December 15 agenda but could not open it. It may give timing for Motion 10.
   https://council.vancouver.ca/20261215/documents/r1memo1.pdf
3. **2027 budget.** CTV reported on December 15 that council deferred the vote on the operating budget. We could not open the City's budget documents, so there is no row on technology or AI spending in the 2027 budget.
   https://vancouver.ca/news-calendar/update-on-2027-budget-dec-2026.aspx
4. **Live copies.** The archived files should match the live ones:

| Row | Live City address | Where to look |
|---|---|---|
| 1 | https://council.vancouver.ca/20261118/documents/cfsc20261118min.pdf | Pages 19 to 23. Council's adoption is on page 2 of the Council minutes at the end of the same file |
| 2 | https://council.vancouver.ca/20261117/documents/regu20261117min.pdf | Page 13, notice 9 |
| 3 | https://council.vancouver.ca/20261118/documents/cfsc20261118min.pdf | Page 32, clause A iii |
| 5 | https://council.vancouver.ca/20261215/regu20261215ag.htm | Top of the agenda |
| 12 | https://council.vancouver.ca/20260715/documents/cfsc20260715min.pdf | Pages 18 to 20 |
| 13 | https://council.vancouver.ca/20260714/documents/regu20260714min.pdf | Pages 61 to 64 |
| 14 | https://council.vancouver.ca/20260715/documents/cfsc20260715min.pdf | Pages 8 to 11 |
| 15 | https://council.vancouver.ca/20260714/documents/r3.pdf | Plan pages 147 to 153. Large file, about 62 MB |
| 16 | https://council.vancouver.ca/20260714/documents/r5.pdf | PDF pages 13 and 14 |
| 17 | https://vancouver.ca/news-calendar/new-ai-chatbot-improves-access-to-city-information-march-2025.aspx | Whole page |

Other City records used, also opened as archived copies:

- July 28, 2026 minutes, pages 3 and 4: council adopts the July 15 committee recommendations, including the tech hub. https://council.vancouver.ca/20260728/documents/regu20260728min.pdf
- July 14, 16 and 21, 2026 minutes, page 19: council approves the Capital Plan. https://council.vancouver.ca/20260714/documents/regu20260714min.pdf
- The same minutes, pages 88 and 89: text of the first AI use motion.
- November 18, 2026 agenda: the first AI use motion is marked withdrawn. https://council.vancouver.ca/20261118/cfsc20261118ag.htm

## Where sources disagree

- **July 21 rezoning referral (row 13).** The Tyee says the delay was thanks to the votes of ABC, then the majority party. The minutes record a unanimous vote with Mayor Sim absent, and Daily Hive also says unanimous. We followed the minutes.
- **First data centre motion (row 12).** The Tyee calls it a late-July motion. The minutes and CTV's story both say July 15.
- **Delivery robot pilot (row 3).** Daily Hive says Councillor Klassen cast the only vote against Motion 12. The minutes say the motion carried unanimously with Councillor Klassen abstaining.
- **Rezoning question period (row 4).** The City's page gives December 2 to 15, 2026 in one place and February 3 to 16, 2027 in another. The row gives both.

## Judgment calls

- The Capital Plan date (row 15) is July 16. The minutes cover three days. They show the item starting on July 14 and resuming on July 16, with no later break before the vote.
- Delivery robots (row 3) are included as automated technology with a stated effect on local jobs. Drop the row if that is too loose. The table still has more than 15 rows.
- Row 18 is a candidate who was not elected. It is kept as campaign background.
- For promises that council has started on, the status is `in-progress` and the row says what is still missing.
- Daily Hive reported on November 14 that Telus had left both Westbank data centre projects, and that Westbank plans to go on with a new partner. That is a company decision, so it is here and not in a row. https://dailyhive.com/vancouver/telus-westbank-vancouver-ai-data-centre-partnership-changes
- Daily Hive also reported Councillor Maloney saying staff had told her the Vancouver Charter does not allow a moratorium on applications. We did not find a City document that says this.

## What was removed from the first version

- Three rows of election news: two campaign withdrawals and the mayoral result.
- The row saying the new council had done nothing on AI or data centres. It had passed Motion 10 on November 18.
- The federal and Telus announcement and the school board Copilot rollout. Neither was a City council action, and the links did not support the dates given.
- Positions of Vote Vancouver, ABC and OneCity's former mayoral candidate. We could not find the statement on the party's own page.
- The row describing our own voter guide.

## Next check

The new council's first hundred days end in late January 2027. Rows 1, 2, 4 and 6 to 11 should be checked again then.
