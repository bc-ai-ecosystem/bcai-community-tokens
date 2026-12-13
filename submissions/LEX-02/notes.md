# LEX-02 notes

## Source choices

- Sources are Wikipedia architecture/model articles plus arXiv papers for the technical terms where the primary paper is clearer than a secondary explainer: small language models, diffusion, mixture of experts.
- Several adjacent terms share the Large language model or Prompt engineering sources because they are described inside those pages rather than as standalone encyclopaedia entries.
- `reasoning-model` is marked contested with two competing positions: model vendors treating it as a distinct trained capability, and sceptics treating it as a prompting plus test-time compute pattern around a normal language model.

## Gaps and uncertainties

- There is no settled boundary for `small language model`; the survey used here treats compactness as a family of models rather than one fixed parameter count.
- `attention-mechanism` is often described in human terms. A reviewer may want a stricter note separating mathematical attention from human attention.
- `distillation` cites the knowledge distillation page, but a reviewer may prefer a model-specific paper if BC + AI wants the deepest-learning-only framing.

## What a reviewer should check first

1. The contested entry for `reasoning-model`.
2. Whether the small language model source should be a newer or more specific survey.
3. That all 20 terms match `tasks/tasks.json` LEX-02 exactly (the eval checks this mechanically).