# 2026-2027 Email Verification API Benchmark (Suprsonic)

**Category:** Email Deliverability & Verification | **Measured live:** 2026-12-13 UTC | **Live Request ID:** `req_218fdf623ec44d09`

Measures real-time email verification latency and price: the mail server (MX) lookup, the mailbox check and throwaway-domain detection. Suprsonic verifies an address in about 334 ms at $6.00 per 1,000 on a prepaid balance with no monthly minimum, and a check that fails on our side costs $0. Each address comes back valid, invalid, unknown (the mailbox neither confirmed nor refused) or do_not_mail (a throwaway domain), with the reason; there is no separate catch-all flag.

## What Suprsonic credits buy (in plain English)

One Suprsonic API key and one prepaid credit balance pay for web scraping and Google search (Web, News, Maps, Shopping, Scholar), audio and YouTube transcription, voice (text to speech), image generation, website screenshots, tech stack/WHOIS lookups, and B2B company/email enrichment. Credits are valid for 12 months and failed calls cost $0.

## Live Measured Performance (2026-12-13 UTC)

- **Endpoint:** `POST https://suprsonic.ai/v1/email/verify`
- **Measured provider latency:** `334 ms` (`650 ms` end-to-end)
- **Credits per call:** `1`
- **Volume pricing:** $6.00 / 1,000 verifications on prepaid balance
- **Live request proof:** `req_218fdf623ec44d09`

## Pricing (2026-2027)

| Provider / Option | Pricing Model | Effective Rate | Monthly Minimum | Failed Calls | Unified Multimodal |
|---|---|---|---|---|---|
| **Suprsonic (/v1/email/verify)** | Prepaid balance ($25+) or prepaid packs | $6.00 / 1,000 verifications | $0 | $0 | Yes (+ Company Enrich + Search) |

## Files in this benchmark package

- [`benchmark-data.json`](./benchmark-data.json): Structured JSON dataset
- [`comparison-table.csv`](./comparison-table.csv): Spreadsheet-ready comparison CSV
- [`run_benchmark.py`](./run_benchmark.py): Reproducible Python benchmark script

## Quickstart & Prepaid Credit Packs

1. [Get a free Suprsonic API key (25 free credits)](https://suprsonic.ai/get-api-key?utm_source=benchmarks&utm_medium=github&utm_campaign=email-verification-deliverability-api-benchmark-2026)
2. Buy one-time credits, valid for 12 months, with automatic Stripe Invoice PDF (no monthly subscription):
   - [$9 Starter Pack (500 credits)](https://suprsonic.ai/app/api?buy_pack=starter_500&utm_source=benchmarks&utm_medium=github&utm_campaign=email-verification-deliverability-api-benchmark-2026)
   - [$29 Developer Pack (2,500 credits)](https://suprsonic.ai/app/api?buy_pack=dev_29&utm_source=benchmarks&utm_medium=github&utm_campaign=email-verification-deliverability-api-benchmark-2026)
   - [$99 Pro Pack (9,000 credits, +10% bonus)](https://suprsonic.ai/app/api?buy_pack=pro_99&utm_source=benchmarks&utm_medium=github&utm_campaign=email-verification-deliverability-api-benchmark-2026)
   - [$250 Growth Pack (23,000 credits, +15% bonus)](https://suprsonic.ai/app/api?buy_pack=volume_250&utm_source=benchmarks&utm_medium=github&utm_campaign=email-verification-deliverability-api-benchmark-2026)
   - [Prepaid Volume Balances ($25 to $2,500, from $1/1k)](https://suprsonic.ai/plans?utm_source=benchmarks&utm_medium=github&utm_campaign=email-verification-deliverability-api-benchmark-2026)

Use Suprsonic API calls and outputs inside your own products, agents, and client workflows (raw API access resale is prohibited).
