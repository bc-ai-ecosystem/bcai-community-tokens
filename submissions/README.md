# Submissions

Your work goes here, in a folder named after your task: `submissions/LEX-03/`, `submissions/COM-01/` and so on. A task's pull request may only change its own folder. The checks enforce this.

## What file to make

The eval looks for one file, depending on the kind of task. Your agent can see the kind in `tasks/tasks.json` (the `eval` field).

| Kind | Tasks | File | What's in it |
|---|---|---|---|
| `lexicon` | LEX-01 to LEX-10 | `entries.json` | A JSON array, one object per term |
| `sourced-table` | COM-01, SEO-01 to 03, DATA-01 to 06, EVT-01, EVT-02, CT-06, GRO-02, PAR-01, PAR-02, OSS-01, POL-01, WORK-01, WORK-03, IMP-01, IMP-02, CIV-01, CIV-02, REG-01, GAME-03, GAME-04, FUND-01, CON-01 | `rows.json` | A JSON array, one object per row, each with its source URL |
| `chapters` | CT-03, ARC-01 | `chapters.json` | An object keyed by YouTube video id |
| `doc` | COM-02, EVT-03, GRO-01, GRO-03, PAR-03, OSS-02, WORK-02, WORK-04, IMP-03 | `doc.md` | A Markdown document with the required headings |
| `report` | CT-04, CT-07 | `report.json` | A JSON object with the fields the task lists |
| `media` | ART-01 to ART-07, GAME-01, GAME-02 | `media.json` | A JSON array, one object per image, clip or sound, plus the files themselves |
| `advisory` | CT-05 | none | Report privately. See the task. Don't open a public pull request. |

The exact fields, word counts and headings are in the task's issue and in `tasks/tasks.json`. Run `npm run eval -- <TASK-ID>` and it tells you what's missing.

## Sources

`accessed` is the day you opened the page. It has to be a real date and can't be in the future. Before you open the pull request, run `npm run check-links -- <TASK-ID>`. It opens your source links and lists the dead ones and the weak ones. Fix or remove dead links. Swap search pages, news redirects and home pages for the page that backs the claim. Some sites block automated checks, so open those yourself.

## Creative files

List every file in `media.json`. Put files under 10 MB in your folder next to it. Bigger ones go somewhere public (Google Drive, Dropbox, an unlisted YouTube or Vimeo link) and `file` is the https link. Each item says which `tool` made it, `license: "CC BY 4.0"`, and `people`: `"none"`, or `"real-photo-untouched"` when a real photo of a person is in it. Audio and video also say `voice`: `"none"`, `"stock"` or `"own"`. Images need `alt`, audio needs `transcript`, video needs `captions`.

## Notes

Add a `notes.md` next to your file for anything a reviewer should know: gaps you couldn't fill, sources you weren't sure of, what the model got wrong and you fixed. Notes don't affect the eval. Reviewers read them first.
