# DATA-02 Notes

## What I did

Fetched auto-generated captions for all 20 YouTube videos via the YouTube I&A player API (Android client context). Each summary was written from the transcript, not the title.

## Gaps

- Some transcripts are auto-generated and imperfect: "Philippe Pasquier" appears as "Philip Pesque" in one transcript, "Kevin Friel" as "Kevin Fel", "Slayamish" for Tsleil-Waututh. The first version of the mVVmf0_zfEc summary kept that mistake. It was corrected on 2026-12-24 from the [video description](https://www.youtube.com/watch?v=mVVmf0_zfEc). I used the names from the video titles and cross-checked where possible.
- The "hot dog is a sandwich" hackathon videos (GLKfNwB8mzE, Mk9hPwR3wCs, gzhzap5c_HQ, orK6Nnc5oEU, szFaO-_saYw, xMtP4b9s3OI, DvH_-WE0Gx8, QVV6mFE4woo) are all from the same survey dataset. I classified them by their primary focus: data pipeline tools vs. data analysis vs. presentation.
- 0_Bz1Zk-MSk has a very short transcript with lots of music markers. The summary reflects what was actually spoken.

## What I was not sure about

- primaryTopic for some videos is ambiguous. I chose the single best fit from the allowed enum (meetups, film, data, ethics, startups, mind, robotics). No video seemed to fit robotics.
- The word count for summaries is 30-70 words. Some are closer to the upper bound. A human reviewer may want to tighten.