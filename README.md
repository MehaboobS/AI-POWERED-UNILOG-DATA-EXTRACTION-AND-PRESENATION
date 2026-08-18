# Unilog AI Product Enrichment Platform

An AI-powered industrial product enrichment pipeline that transforms messy
manufacturer/distributor catalogue data into standardized, searchable,
validated product records.

The system combines deterministic data processing, controlled vocabularies,
reference-data retrieval, LLM reasoning, validation, confidence scoring,
human review, and ground-truth evaluation.

---

## 1. Problem Statement

Industrial distributors often receive product catalogue data in an
inconsistent and incomplete format.

Typical examples include:

- Cryptic product descriptions
- Abbreviated technical terminology
- Inconsistent manufacturer names
- Multiple spellings of the same brand
- Missing attributes
- Inconsistent units of measurement
- Decimal dimensions where trade users expect fractions
- Unstructured product specifications

Example raw input:

```text
Mfg Part Number:
PDSH4816AF

Part Description:
PDSH4816AF Dishwasher SS - Display Only
