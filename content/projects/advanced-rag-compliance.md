+++
title = "Comparing Five Document-Search (RAG) Pipelines on AI Compliance Laws"
card_title = "Advanced RAG Pipelines on AI Compliance"
date = 2026-12-26
weight = 1
category = "RAG & Evals"
subtitle = "Independent Side Project · Adapted from DeepLearning.AI's Advanced RAG Short Course"
summary = "Compares Basic, Sentence-Window, Auto-Merging, Structure-Aware, and Hybrid RAG with LlamaIndex over the EU AI Act & NIST AI RMF 1.0, evaluated with TruLens using OpenRouter and uv."
paper = "/papers/advanced-rag-compliance.pdf"
paper_pages = 4
paper_note = "4-page technical report · yellow highlights mark key takeaways for quick skimming"
github = "https://github.com/unmeshmali25/Building_and_Evaluating_Advanced_RAG"
tags = ["RAG", "LlamaIndex", "TruLens", "Hybrid Search", "AI Evals", "OpenTelemetry"]
+++

Compares Basic, Sentence-Window, Auto-Merging, Structure-Aware, and Hybrid RAG with LlamaIndex over the **EU AI Act** and **NIST AI RMF 1.0**, evaluated via TruLens (Context Relevance, Groundedness, Answer Relevance) and factual coverage using OpenRouter and `uv`.

- **Core idea:** Keep the answering model, embeddings, prompt, and judge fixed across a shared compliance question set so every run isolates only how documents are chunked and retrieved.
- **Surprising finding:** Fancier retrieval didn't win out of the box—Sentence-Window and Auto-Merging both trailed the simple Basic RAG baseline while running slower and taking more storage.
- **What actually worked:** Splitting PDFs along real legal headings (Articles, Recitals, and NIST sections) delivered the strongest quality and speed, and pairing it with keyword + vector hybrid search boosted multi-clause recall.
