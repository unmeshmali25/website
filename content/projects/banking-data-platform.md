+++
title = "Cost-Gated Medallion Lakehouse on Google Cloud for Banking Analytics"
card_title = "Banking Medallion Lakehouse on GCP"
date = 2026-12-16
weight = 3
category = "Data Engineering"
subtitle = "Google Cloud Platform (us-central1) · Technical Report"
summary = "End-to-end GCP banking data platform combining metadata-driven Cloud SQL CDC and Pub/Sub streaming in a BigQuery Medallion lakehouse, orchestrated by 8 Airflow DAGs with $0 idle cost."
paper = "/papers/banking-data-platform.pdf"
paper_pages = 5
paper_note = "5-page technical report · rendered from PDF"
github = "https://github.com/unmeshmali25/google-cloud-data-engineering-banking"
tags = ["GCP", "BigQuery", "Apache Beam", "PySpark", "Airflow", "Terraform"]
+++

An end-to-end banking analytics platform on Google Cloud that unifies slow-changing relational records (Cloud SQL PostgreSQL 15) with real-time transaction events (Pub/Sub) inside a repeatable BigQuery Medallion lakehouse.

- **Zero-idle Terraform cost gating:** 10 reusable modules place every hourly-billed service (`Cloud SQL`, `Dataproc`, `Composer`) behind `enable_*` flags defaulting to `false`, avoiding ~$250–300/mo in idle Cloud Composer costs.
- **Metadata-driven batch & streaming:** Four BigQuery control tables drive watermarks, quality rules, and audit logs across two Apache Beam / Dataflow pipelines (CDC Parquet + Pub/Sub DLQ/dedupe) and an ephemeral PySpark Bronze loader.
- **Idempotent Silver & Gold + CI:** Atomic BigQuery `MERGE` builds SCD Type 2 dimensions, a unified fact table, and 4 Gold marts—verified by offline Beam/Spark/Airflow tests and a live end-to-end run.
