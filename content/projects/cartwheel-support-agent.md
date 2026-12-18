+++
title = '"Cartwheel" Support AI Agent: Tooling, Observability & Evals'
card_title = '"Cartwheel" Support AI Agent'
date = 2026-12-17
weight = 1
category = "AI Agents & Evals"
subtitle = "Maven AI Evals Bootcamp · Fork of Course Starter Repo"
summary = "Multi-role AI support agent built on a fork of the Maven AI Evals starter repo with code-enforced auth, self-hosted Langfuse tracing, a 250-scenario eval suite, and a custom 2D PCA trace-review app."
paper = "/papers/cartwheel-support-agent.pdf"
paper_pages = 4
paper_note = "4-page technical report · rendered from PDF"
github = "https://github.com/unmeshmali25/cartwheel-homeworks"
tags = ["OpenAI Agents SDK", "FastAPI", "OpenTelemetry", "Langfuse", "AI Evals"]
+++

Built on a fork of the Maven *Evaluating and Improving AI Agents* starter repository, **Cartwheel** turns a synthetic 20-store commerce scaffold into an authenticated, observable support agent with a grounded evaluation corpus and human review workflow.

- **Code-enforced guardrails:** Added 6 tools (10 total) behind HMAC-authenticated FastAPI sessions so authorization and refund limits are enforced in Python, not prompts.
- **End-to-end tracing & evals:** Instrumented OpenTelemetry + self-hosted Langfuse v3 spans and evaluated the agent across a validated synthetic scenario suite with injected data-quality defects.
- **Custom trace-review SPA:** Built a 4-view review app with dependency-free 2D PCA + *k*-means clustering and non-overlapping batch sampling for structured error analysis.
