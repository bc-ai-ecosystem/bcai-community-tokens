# LEX-09 notes

## Source choices

- Sources are Wikipedia articles for established business and engineering terms (Use_case, Procurement, Technological_unemployment, Productivity, Return_on_investment, Vendor_lock-in, Total_cost_of_ownership, Proof_of_concept, Pilot_project, Technology_adoption_life_cycle, Change_management, MLOps, Interoperability).
- `augmentation` cites the Augmented_intelligence article because that is the closest Wikipedia page to the concept of AI augmentation at work.
- `llmops` uses the MLOps article, which covers LLMOps as the language-model extension of MLOps; there is no standalone LLMOps article.
- `ai-platform` uses Amazon_SageMaker as a concrete example, since there is no generic AI_Platform article.
- `build-versus-buy` uses Standardization, which discusses make-or-buy decisions; there is no dedicated article.
- `deployment` uses the general Wikipedia page on deployment because there is no AI-specific deployment article; the AI application is noted in the definition.

## Gaps and uncertainties

- `ai-readiness` uses Artificial_intelligence_industry_in_Singapore, which describes the AI Readiness Index (AIRI); a reviewer may prefer a framework-specific source.
- `llmops` is marked evolving because the term is still settling; some people use it as a synonym for MLOps applied to language models, others see it as a distinct practice.
- `ai-platform` and `build-versus-buy` use adjacent articles rather than exact matches.

## What a reviewer should check first

1. The sources for `ai-readiness` and `ai-platform` (adjacent rather than dedicated articles).
2. Whether `llmops` should be marked stable rather than evolving.
3. That all 20 terms match `tasks/tasks.json` LEX-09 exactly (the eval checks this mechanically).