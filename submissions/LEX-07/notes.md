# LEX-07 notes

## Source choices

- Sources are Wikipedia articles for established governance and ethics terms (Ethics_of_artificial_intelligence, AI_safety_governance, Regulation_of_artificial_intelligence, Algorithmic_bias, Explainable_AI, Open_weights for model cards).
- `responsible-ai` uses Ethics_of_artificial_intelligence because there is no dedicated Responsible_artificial_intelligence article; the ethics article covers the contested framing.
- `responsible-ai` is marked contested with two competing positions: industry advocates who see it as a practical commitment, and critics who see it as marketing.
- `ai-governance`, `ai-compliance` share the AI_safety_governance source because they are closely related concepts covered in the same article.
- `transparency` uses Algorithmic_transparency, which covers the principle as applied to algorithms.
- `ai-assurance` uses AI_auditing, the closest established article to the term.
- `ai-standard` uses ISO/IEC JTC 1/SC 42, the standards committee behind the AI standards.
- `algorithmic-impact-assessment` uses the EU_Artificial_Intelligence_Act article, which discusses impact assessments in detail.
- `cumulative-harm` uses Microaggression, which covers the idea of accumulating small harms over time.
- `model-card` uses Open_weights, which describes model cards. There is no standalone Model_card article.
- `system-card` uses System_card, a general page; the term is mostly used in AI system documentation.

## Gaps and uncertainties

- `cumulative-harm` has no dedicated Wikipedia article. Microaggression is the closest analogue; a reviewer may prefer a different source.
- `ai-assurance` and `ai-standard` are marked evolving because the terms are still settling in practice; people disagree about what counts as assurance or a standard.
- `model-card` relies on Open_weights rather than a dedicated article.

## What a reviewer should check first

1. The source for `cumulative-harm` (may need a different or newly created article).
2. The contested definition for `responsible-ai`.
3. That all 20 terms match `tasks/tasks.json` LEX-07 exactly (the eval checks this mechanically).