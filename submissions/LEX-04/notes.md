# LEX-04 notes

## Source choices

- Sources are Wikipedia articles for the established data terms (training data, dataset, annotation, quality, embedding, vector database, knowledge graph, provenance, lineage, semantic search, learning to rank, data pipeline, transfer learning) plus arXiv papers where the primary paper is the cleanest definition (retrieval-augmented generation: Lewis et al. 2020; grounding: Lee et al. 2023, arXiv 2311.09069).
- `data-contamination` cites the Language model benchmark article because there is no standalone Wikipedia page for contamination; the benchmark page covers test-set contamination in context.
- `chunking`, `retrieval`, and `reranking` cite the RAG and learning-to-rank articles because they are sub-steps of those systems rather than standalone topics.

## Gaps and uncertainties

- `grounding` uses the Lee et al. arXiv paper (2311.09069) because the Wikipedia "Grounding" page is a disambiguation. A reviewer may want a broader source if they prefer encyclopaedic over paper-based citations.
- `synthetic-data` is marked evolving because the debate about AI training on AI-generated data is not settled.
- `vector-database` is marked stable but the category is young; a reviewer may want to see it as evolving if they think the tooling is still settling.

## What a reviewer should check first

1. The source for `data-contamination` (Language model benchmark) since there is no dedicated contamination article.
2. Whether `grounding` should cite a broader source than the Lee et al. paper.
3. That all 20 terms match `tasks/tasks.json` LEX-04 exactly (the eval checks this mechanically).