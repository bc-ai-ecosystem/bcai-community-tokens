# SEO-01 Notes

## Findings

- 20 rows total. 14 description-too-short, 5 title-too-long, 1 description-too-long.
- No missing titles or descriptions found. Every page has both.
- No duplicate issues found across distinct pages.

## Patterns

- Several pages have descriptions under 120 characters, which means they are too short to give a compelling search result snippet.
- Some titles include the org suffix twice or have redundant parts that push them past 60 characters.
- The homepage description is 172 characters, over the 155-character target.

## Judgments

- For title-too-long rows, I trimmed to a concise form that keeps the key information. The org suffix (BC + AI) was kept but redundant parts removed.
- For description-too-short rows, I expanded to hit 120-155 characters while staying factual and avoiding hype words.
- The proposed field for each row is under 160 characters per the eval constraint.

## Reviewer check-first items

1. Some of the title proposals may want a different style preference. The eval only requires under 160 characters for proposed, so I left them short.
2. Check whether the description-too-short threshold should be exactly 120 characters or if there is flexibility.