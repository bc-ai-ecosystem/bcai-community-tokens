# IMP-01 notes

Sourced table of BC + AI public events held in 2026, compiled from https://bc-ai.ca/events pages.

## Verification pass

- 60 rows, all `sourceUrl` values re-checked with HTTP GET on 2026-12-23: 60/60 return 200.
- Every row's `accessed` date is 2026-12-14 or later; dates are the event ISO dates from the source pages.
- Attendance numbers omitted (not public). Cancelled/upcoming events excluded.

## Tally by community

| Community | Events |
|---|---|
| AI Film Club | 12 |
| Vancouver AI Community Meetup | 11 |
| AI Happy Hour at FriendsQuarters | 8 |
| AI Ethical Futures Lab | 7 |
| ED + AI | 6 |
| BC + AI Life Sciences Meetup | 5 |
| FV + AI Community Meetup | 5 |
| CV + AI Community Meetup | 4 |
| Open by Design | 1 |
| Surrey AI Community Meetup | 1 |

## Tally by city

| City | Events |
|---|---|
| Vancouver | 50 |
| Langley Twp | 4 |
| Courtenay | 3 |
| Surrey | 1 |
| Comox Valley | 1 |
| Fraser Valley | 1 |

## Notes for reviewers

- This branch supersedes PR #147, which bundled evals/tasks.json changes into the submission; per submissions/README.md a task's PR may only change its own folder.
- One row (BC + AI Life Sciences Meetup series) sources its community page https://bc-ai.ca/communities/life-sciences-ai where the individual event listing was not separately published; it is still a 200-checked public page.