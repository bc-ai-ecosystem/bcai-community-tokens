# ART-02 notes: three poster promos

## What this is

Three silent 15-second vertical clips, 1080x1920 at 30 frames a second. Each one starts from a real poster for a past Vancouver AI meetup.

| Clip | Event | Poster found on |
|---|---|---|
| `promo-2026-08.mp4` | Meetup #32, August 26, 2026 | [event page](https://bc-ai.ca/events/vancouver-ai-meetup-2026-08) |
| `promo-2026-09.mp4` | Meetup #33, September 30, 2026 | [event page](https://bc-ai.ca/events/2026-09-30-vancouver-ai-meetup-33-september-30-at-the-space-centre) |
| `promo-2026-12.mp4` | Meetup #36, December 16, 2026 | [event page](https://bc-ai.ca/events/2026-12-16-vancouver-ai-community-meetup) |

Each clip opens close on the art, pulls back to the whole poster by about 6 seconds, and holds it until about 12 seconds. It then fades to the plain card. The event number, date and venue are added below the poster and come from the event pages. The December poster shows the venue only as a small logo, so that line matters most there.

## Who did what

- domdoss made the first draft. The end card, the length, the format and the slow-zoom idea are theirs.
- Claude (Anthropic), working for a maintainer, made the changes: new source posters, new edit, `make_promos.py`, `media.json` and these notes.
- The first draft used event photos, not posters, and its end card was not in the clips. Those clips and photo copies are removed.

## Rights: please confirm before merging

- **Posters:** no licence or designer credit was found on the three event pages. The [site terms](https://bc-ai.ca/terms) say content is owned by BC + AI or used with permission, and may not be reproduced without permission. BC + AI needs to confirm it can share these posters inside CC BY 4.0 clips.
- `media.json` says CC BY 4.0 because the task requires it. We can only speak for the new motion and layout, not the poster art.
- **Photos:** none are used. The [press kit](https://bc-ai.ca/press-kit) limits its photos to editorial coverage, with credit.
- The poster files are not copied here. The script lists their links and checksums.

## People

`people` is `none`. The posters show a toy, a classical sculpture and a drawn Sasquatch. The December page has a "Kris on the poster" photo comparison. We did not see which image that refers to, so BC + AI should confirm the Sasquatch is not meant as a portrait. Nothing on any poster was redrawn. The posters were only scaled, moved and lit.

## Rebuild

Save the posters under the names in `make_promos.py`, then run `python3 make_promos.py <folder>`. It needs ffmpeg and the Noto Sans fonts.

## For the reviewer

- Watch each clip once on a phone.
- The last 2.6 seconds are a still card, as the task asks.
- There is no sound. Add music when posting if you want it.
