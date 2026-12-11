# n8n-nodes-suprsonic

The [Suprsonic](https://suprsonic.ai/?utm_source=n8n&utm_medium=node&utm_campaign=readme) node for [n8n](https://n8n.io): Google search (web,
News, Scholar, Shopping, Maps places and reviews), web scraping to Markdown, screenshots, research reports, company
enrichment, work email finding and verification, phone validation, website tech stack and WHOIS, image generation,
transcription and video details, all through one API key. It also works as a tool for n8n's AI Agent node.

## Install

In n8n, open **Settings > Community Nodes**, choose **Install**, and enter `n8n-nodes-suprsonic`.

## Credentials

Create an API key at [suprsonic.ai/get-api-key](https://suprsonic.ai/get-api-key?utm_source=n8n&utm_medium=node&utm_campaign=readme) (a new
account gets 25 free credits once its email is confirmed), then add a **Suprsonic API** credential in n8n with it.
Calls are charged only when they succeed. Credits are bought once, with no subscription, and never expire:

- [Starter Pack: $9 for 500 credits](https://suprsonic.ai/get-api-key?buy_pack=starter_500&utm_source=n8n&utm_medium=node&utm_campaign=readme)
- [Builder Pack: $25 for 2,000 credits](https://suprsonic.ai/get-api-key?buy_pack=builder_2000&utm_source=n8n&utm_medium=node&utm_campaign=readme)
- [Developer Pack: $29 for 2,500 credits](https://suprsonic.ai/get-api-key?buy_pack=dev_29&utm_source=n8n&utm_medium=node&utm_campaign=readme)
- [$50 Pack: $50 for 4,500 credits](https://suprsonic.ai/get-api-key?buy_pack=pro_50&utm_source=n8n&utm_medium=node&utm_campaign=readme)

Larger packs, prepaid balances priced per 1,000 calls and monthly plans are on
[suprsonic.ai/plans](https://suprsonic.ai/plans?utm_source=n8n&utm_medium=node&utm_campaign=readme_plans).

## Operations

| Operation | What it returns |
|---|---|
| Search: Web | Search the web with SERP, AI synthesis, or both |
| Search: Research | Multi-step deep research: search, scrape, enrich entities, and synthesize into a cited report |
| Web Page: Scrape | Extract content from any URL as Markdown or HTML |
| Web Page: Screenshot | Capture a rendered screenshot of any webpage |
| Web Page: Get Site Intel | Get comprehensive domain intelligence: WHOIS, DNS, SSL, tech stack, email security, hosting |
| Company: Enrich | Enrich company data by domain |
| Email: Find | Find professional email addresses |
| Email: Verify | Check whether an email address takes mail, or is disposable |
| Phone: Validate | Check whether a phone number is valid and in service, its line type and carrier |
| Media: Generate Image | Generate images from text prompts |
| Media: Transcribe | Transcribe audio, video or a YouTube video with speaker diarization and timestamps |
| Media: Get Video Info | Extract video metadata, available formats, and thumbnail from any URL |

Each operation returns the `data` object of Suprsonic's answer as one item. Prices per call: https://suprsonic.ai/llms.txt.

## Support

support@suprsonic.ai. Source: https://github.com/founden-bot/n8n-nodes-suprsonic.

## Usage terms

Suprsonic API calls and outputs may be used inside your own products, apps, agents, and client workflows. Reselling raw API access is not permitted.
