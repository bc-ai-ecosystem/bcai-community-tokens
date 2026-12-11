# LEX-05 notes

## Source choices

- Sources are Wikipedia articles for the established statistics and software terms (concept drift, dataset shift, robustness, calibration, precision and recall, signal detection theory, accuracy and precision, observability, reliability engineering, regression testing) plus IBM's AI guardrails explainer and the language model benchmark article for the two terms where Wikipedia has no dedicated page.
- `evaluation` cites the Model evaluation article because there is no standalone Evaluation page.
- `validation` cites the Training, validation, and test data sets article because there is no standalone Validation page.

## Gaps and uncertainties

- `red-teaming` is marked evolving because the term is still settling in AI circles; it borrows from security testing but the practice is different.
- `guardrail` cites IBM's explainer because there is no dedicated Wikipedia article; a reviewer may want a research paper if they prefer academic sources.
- `hallucination` is marked evolving because the term is still being defined and people disagree about what counts.

## What a reviewer should check first

1. The source for `guardrail` (IBM explainer) since there is no dedicated encyclopedia article.
2. Whether `red-teaming` should be marked stable rather than evolving if reviewers think the term has settled.
3. That all 20 terms match `tasks/tasks.json` LEX-05 exactly (the eval checks this mechanically).