# LEX-06 notes

## Source choices

- Sources are Wikipedia articles for established security and privacy terms (Prompt_injection, Adversarial_machine_learning, Differential_privacy, Access_control, Information_security, Supply_chain_security, Threat_model, Incident_response) plus AI-specific pages where Wikipedia has dedicated entries (AI_safety, Backdoor_(computing) for model poisoning, Open_weights for model extraction).
- `privacy`, `confidentiality`, `data-minimization` use the general Wikipedia pages because the concepts are not AI-specific; the AI application is noted in the definition.
- `content-authenticity` cites the Deepfake article because there is no standalone Content_authenticity page; the concept is covered there.
- `digital-replica` cites the No_Fakes_Act article, which defines the term and covers the consent questions.
- `model-extraction` cites Open_weights, which covers extraction attacks; the term is also mentioned in the Adversarial_machine_learning article.

## Gaps and uncertainties

- `ai-safety` uses the Wikipedia article on AI_safety. The related AI alignment article is a good secondary read but AI_safety covers the term as used here.
- `digital-replica` is marked evolving because the term is still settling; some people use it for voice clones, others for full persona models.
- `content-authenticity` is marked evolving because the category is new and people disagree about what counts as authentic.

## What a reviewer should check first

1. The source for `digital-replica` (No_Fakes_Act is a US bill, so the framing is American; a reviewer may prefer a broader source).
2. Whether `digital-replica` and `content-authenticity` should be marked stable rather than evolving.
3. That all 20 terms match `tasks/tasks.json` LEX-06 exactly (the eval checks this mechanically).