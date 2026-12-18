+++
title = "{{ replace .File.ContentBaseName "-" " " | title }}"
card_title = "{{ replace .File.ContentBaseName "-" " " | title }}"
date = {{ .Date }}
draft = true
weight = 10
category = "Technical Report"
subtitle = "Side Project · Technical Report"
summary = "Concise 1–2 line summary shown on project cards."
# Drop your PDF into static/papers/<slug>.pdf and reference it below:
paper = "/papers/{{ .File.ContentBaseName }}.pdf"
paper_pages = 4
paper_note = "Technical report · rendered from PDF"
github = "https://github.com/unmeshmali25/{{ .File.ContentBaseName }}"
tags = ["Tag 1", "Tag 2", "Tag 3"]
+++

One concise 1–2 sentence executive summary of the problem and what you built.

- **Key takeaway 1:** One-line architectural highlight.
- **Key takeaway 2:** One-line verification or cost/performance result.
- **Key takeaway 3:** One-line operational or evaluation outcome.
