+++
title = "Comparing Five Document-Search (RAG) Pipelines on AI Compliance Laws"
card_title = "Advanced RAG Pipelines on AI Compliance"
date = 2026-12-26
weight = 1
category = "RAG & Evals"
subtitle = "Independent Side Project · Adapted from DeepLearning.AI's Advanced RAG Short Course"
summary = "Controlled benchmark of 5 RAG pipelines over 192 pages of EU AI Act and NIST AI RMF 1.0 PDFs—evaluating chunking and Hybrid BM25+Dense RRF with TruLens Triad and Coverage."
paper = "/papers/advanced-rag-compliance.pdf"
paper_pages = 4
paper_note = "4-page technical report · yellow highlights mark key takeaways for quick skimming"
github = "https://github.com/unmeshmali25/Building_and_Evaluating_Advanced_RAG"
tags = ["RAG", "LlamaIndex", "TruLens", "Hybrid Search", "AI Evals", "OpenTelemetry"]
+++

A controlled benchmark of five RAG pipelines across 192 pages of official AI compliance PDFs—the **EU AI Act** (144 pages) and **NIST AI RMF 1.0** (48 pages)—holding the generator LLM, embedder, prompt, judge, and two-excerpt cap fixed across 15 questions (46 PDF-verified checkpoints) so only retrieval changes.

- **Measurement beat intuition:** Both classic advanced methods—Sentence-Window (`sw_w3`, Triad 0.646, Cov 0.519) and Auto-Merging (`automerge_v1`, Triad 0.747, Cov 0.564)—regressed below the simple `basic_v1` baseline (0.795 / 0.658) while running 2.5×–3.4× slower and using 6×–18× more disk space.
- **Clean legal boundaries won quality and speed:** Splitting PDFs along real Articles, Recitals, Annexes, and NIST sections (`structure_v1`)—with the exact same plain vector search as baseline—achieved the highest RAG Triad (0.803), highest Groundedness (0.908), and lowest single-run average latency (1.71s).
- **Hybrid search lifted cross-clause recall and exposed an RRF trap:** Reusing the 364-chunk structure index with BM25 + Dense Reciprocal Rank Fusion (`hybrid_v1`) reached the best overall Coverage (0.661) and cross-clause Coverage (0.688, +0.260 over baseline), while TruLens traces pinpointed how RRF rank cutoffs drop single-list #1 hits.
