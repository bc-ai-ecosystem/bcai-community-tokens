# LEX-08 notes

## Source choices

- Most entries cite Wikipedia or a primary body (NIST-style definitions via Wikipedia, arXiv papers, IBM/IEA/Britannica explainers). Definitions here are written from scratch, not copied from any glossary.
- `sovereign-ai` is marked `contested` with two competing positions: national full-stack advocates versus the Brookings "managed interdependence" report. Reviewers may want a third position from a Canadian source.
- `public-compute` leans on the Ada Lovelace Institute report, which gives a usable working definition. Other framings (UK AIRR, OECD) exist; I picked one to keep entries to one source each.
- `quantization` cites the Model compression article, which covers the neural-network sense specifically. The general Wikipedia "Quantization" disambiguation page is too broad for a plain-language entry.

## Gaps and uncertainties

- `energy-consumption`, `water-consumption` and `carbon-footprint` are generic terms applied to AI here. A reviewer may want a dedicated AI-environmental-footprint source (e.g. the Strubell et al. paper) for the carbon entry specifically.
- `inference-scaling` is marked `emerging` because the research literature uses several names for it (test-time compute, inference scaling laws) and the term is not settled.
- No BC-specific examples were added, per the task's `notOk` list. If BC + AI wants local anchors, that should be a separate editorial pass.

## What a reviewer should check first

1. The contested definition of `sovereign-ai`.
2. Whether `compute` should be marked `stable` rather than `evolving`.
3. That all 20 terms match `tasks/tasks.json` LEX-08 exactly (the eval checks this mechanically).