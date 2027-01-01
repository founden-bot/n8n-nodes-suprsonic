# n8n-nodes-suprsonic


> **1-Click Editor MCP & Auto-Top-Up:** Use the same pay-on-success balance inside [Cursor](https://suprsonic.ai/mcp?client=cursor) or [VS Code](https://suprsonic.ai/mcp?client=vscode) (`https://suprsonic.ai/v1/mcp/connect`), and enable optional single-checkout Auto-Top-Up on [suprsonic.ai/plans](https://suprsonic.ai/plans) so automated video jobs never stop at HTTP 402.

The [Suprsonic](https://suprsonic.ai/?utm_source=n8n&utm_medium=node&utm_campaign=readme) node for [n8n](https://n8n.io): video download from YouTube,
TikTok, Instagram, Facebook and X as an MP4 or MP3 file, the videos of a channel or playlist, what a video shows and says
in words an AI step can read, transcription, subtitles and text to speech, Google search
(web, News, Scholar, Shopping, Maps places and reviews), web scraping to Markdown, screenshots, research reports, company
enrichment, work email finding and verification, phone validation, website tech stack and WHOIS, and image generation,
all through one API key. It also works as a tool for n8n's AI Agent node. n8n has verified it, so it runs on n8n Cloud
as well as on your own server.

## Install

- **n8n Cloud**: search for **Suprsonic** in n8n's node panel and add it (if it does not show, turn on Verified
  Community Nodes in the Admin Panel and restart the instance).
- **Self-hosted n8n**: open **Settings > Community Nodes**, choose **Install**, and enter `n8n-nodes-suprsonic`.

Download Video, Generate Subtitles and Text to Speech came with version 0.2.0, List Videos and Watch Video with 0.3.0, YouTube and TikTok captions with 0.3.1, and Break Down Ad plus frame-accurate video clipping (`start_seconds`/`end_seconds` under Download Options) with 0.3.2.
These operations are available on n8n Cloud. To download a video without the community node, call `POST https://suprsonic.ai/v1/video/download` from an HTTP Request node
with the same key: [importable workflows](https://suprsonic.ai/integrations/n8n?utm_source=n8n&utm_medium=node&utm_campaign=readme).

## Download a video

Pick **Media > Download Video**, paste a link, choose MP4, MP3 or M4A and a quality. The step waits until the file is
ready and puts it on the item as a file (field `data`), ready for a Google Drive, S3, Telegram, Slack or YouTube upload
step, beside its title, size, length and a download link that works for one hour. A video costs 3 credits and an audio
file 2, charged only when the file is handed over; a refused or failed download costs nothing.

- **Short requests (0.3.3).** For whole videos or audio, turn on **Background** in **Download Options**.
  If the status is `processing`, pass `retry_after_seconds` to a Wait step, then the `job_id` to **Get Download**
  with **Background** on. Repeat while processing. A `done` item contains the link. Turn off **Include File** for
  link-only delivery. Leave Background off for clips.
- **Long videos.** The step waits up to four minutes unless you change **Max Wait**. A download still running by then
  stops the step with its job ID, or returns that ID when you set **If Not Ready in Time** to do so. **Media > Get
  Download** picks the same download up again with it, at no extra cost.
- **Large files.** Files over 200 MB stay as a link unless you raise **Max File Size**, which keeps a small n8n
  instance from running out of space.
- **Rights.** Download only what you own or are allowed to use, as each site's terms and copyright law require.

## Follow a channel, or let an AI step see a video

- **Media > List Videos** takes the link of a YouTube channel or playlist, a TikTok account or a Twitch channel and gives
  each video as an item of its own (link, title, length, date, views), a channel's newest first: 1 credit for the whole
  list. Follow it with Download Video, Transcribe or Watch Video.
- **Media > Watch Video** returns what a video shows and says: a written description of its pictures with times, the
  pictures themselves as links, and the transcript. Give those words to any AI step. 5 credits for up to 10 minutes of
  video.
- **Long videos.** Watch Video, Transcribe and Generate Subtitles wait up to four minutes unless you change **Max Wait**
  under Options. A step that stopped waiting was not charged, and running it again picks the video up where it was.

## When a step fails

The error names the reason and what to do, and a failed call costs nothing. With **On Error > Continue** in the step's
settings, an item that failed comes out with its `error` and the other items go on. Several items run five at a time, and
a key that reaches its calls per minute waits instead of failing.

## Credentials

Create an API key at [suprsonic.ai/get-api-key](https://suprsonic.ai/get-api-key?utm_source=n8n&utm_medium=node&utm_campaign=readme) (a new
account gets 25 free credits once its email is confirmed), then add a **Suprsonic API** credential in n8n with it.
Calls are charged only when they succeed. Credits are bought once, with no subscription, and are valid for 12 months:

- [Starter Pack: $9 for 500 credits](https://suprsonic.ai/get-api-key?buy_pack=starter_500&utm_source=n8n&utm_medium=node&utm_campaign=readme)
- [Builder Pack: $25 for 2,000 credits](https://suprsonic.ai/get-api-key?buy_pack=builder_2000&utm_source=n8n&utm_medium=node&utm_campaign=readme)
- [Developer Pack: $29 for 2,500 credits](https://suprsonic.ai/get-api-key?buy_pack=dev_29&utm_source=n8n&utm_medium=node&utm_campaign=readme)
- [$50 Pack: $50 for 4,500 credits](https://suprsonic.ai/get-api-key?buy_pack=pro_50&utm_source=n8n&utm_medium=node&utm_campaign=readme)

Larger packs, prepaid balances priced per 1,000 calls and monthly plans are on
[suprsonic.ai/plans](https://suprsonic.ai/plans?utm_source=n8n&utm_medium=node&utm_campaign=readme_plans).

## What Suprsonic credits buy (in plain English)

One Suprsonic API key and one credit balance cover video downloads (YouTube, TikTok, Instagram, Facebook, X), web scraping and Google search (Web, News, Maps, Shopping, Scholar), audio and YouTube transcription, voice (text to speech), image generation, website screenshots, tech stack lookups, and B2B company/email enrichment. Credits are valid for 12 months and failed calls cost 0 credits.

## Working workflow examples

Import a workflow with **Import from File**, select your **Suprsonic API** credential on each Suprsonic node, and replace the example inputs before you click **Execute workflow**.

- [**Export existing TikTok and YouTube captions as a ZIP of SRT files**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/batch-video-subtitles.json). Paste your recording links and set a credit limit. The workflow checks for duplicates, lists missing tracks in the index, and gives you a retry list for failed requests. Allow up to one credit per distinct video per run. [See the setup and a tested example](https://github.com/founden-bot/n8n-suprsonic-workflows#export-existing-captions-in-a-batch).
- [**Download a video and save it to Google Drive**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/video-to-google-drive.json): takes a YouTube, TikTok, Instagram or Facebook link from a form, downloads the MP4 and uploads it to a Drive folder.
- [**Save a YouTube channel's new videos to Google Drive**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/new-channel-videos-to-google-drive.json): watches a channel's feed and stores every new upload once, unattended.
- [**Every new video of a channel, as text**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/new-channel-videos-to-text.json): lists a channel's, playlist's or TikTok account's newest videos each morning and writes out only the ones it has not seen.
- [**Video link to MP3, transcript and SRT subtitles**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/video-to-transcript-and-subtitles.json): downloads a video's audio once, then writes its transcript and a subtitle file from it.
- [**Lead enrichment (company data + verified email + recent news)**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/lead-enrichment.json): enriches a domain, checks deliverability on a lead email, and fetches recent news in one run.
- [**Audio or YouTube video transcription brief**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/media-transcribe-brief.json): extracts video details and produces a speaker-labeled transcript with timestamps from any public audio or video URL.
- [**Competitor page monitor (scrape + screenshot + tech stack)**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/competitor-page-monitor.json): scrapes a URL to Markdown, captures a PNG screenshot, and pulls WHOIS, DNS, and tech-stack intel.
- [**Google Maps leads + website tech stack + verified email**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/google-maps-leads-and-tech-stack.json): pulls local businesses from Google Maps, inspects their site tech stack, finds a work email, and verifies deliverability on one key.
- [**Deep web research report + branded cover image**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/deep-research-and-cover-image.json): runs multi-source web research with citations and generates a matching 16:9 editorial cover image in one run.
- [**Google Shopping & web SERP price tracker**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/google-shopping-and-serp-tracker.json): pulls live Google Shopping product listings, checks organic Google SERP rankings, and scrapes the top landing page to Markdown.
- [**Video ad creative breakdown (hook, script & scene storyboard)**](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/examples/video-ad-creative-breakdown.json): accepts a TikTok, Instagram Reels, YouTube, or Facebook video ad URL via webhook and returns the structured hook, transcript, pacing, and scene-by-scene storyboard via `POST /v1/video/ad-breakdown`.
- **Self-hosted Docker MCP for n8n AI Agents:** run `docker run --rm -p 3100:3100 -e SUPRSONIC_API_KEY=omk_your_key suprsonicai/mcp-server --http --port 3100` (`linux/amd64` + `linux/arm64`) or connect n8n's MCP Client node directly to `https://suprsonic.ai/v1/mcp`.
- [**More importable workflows**](https://github.com/founden-bot/n8n-suprsonic-workflows).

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
| Media: Transcribe | Transcribe audio, a video file or a video from its link, with speaker diarization and timestamps |
| Media: Get Video Info | Get one video's details, formats and captions (YouTube, TikTok), or the videos of a whole channel, playlist or account |
| Media: Watch Video | Watch a video from its link: time-stamped pictures of what is shown and a time-stamped transcript of what is said |
| Media: Break Down Video Ad | Break down a TikTok, Instagram Reels, YouTube or Facebook video ad into its hook, script, transcript, pacing and scene-by-scene storyboard |
| Media: Download Video | Download video from any URL and return a temporary download link |
| Media: Generate Subtitles | Generate SRT/VTT subtitles from audio, a video file or a video's link |
| Media: Text to Speech | Convert text to speech audio |
| Media: Get Download | Continue a download that was still running and get its file. Checking is free. |
| Media: List Videos | Get the videos of a YouTube channel or playlist, a TikTok account or a Twitch channel, one item each. Cost: 1 credit for the whole list. |

Each operation returns the `data` object of Suprsonic's answer as one item (List Videos: one item per video); Download Video, Get Download and Text to Speech add the file. Prices per call: https://suprsonic.ai/llms.txt.

## 2026-2027 Open-Web API Benchmarks (Datasets & PDF Reports)

Live-measured 2026-2027 latency, pricing, and stack-consolidation benchmark packages (JSON datasets, CSV tables and reproducible Python scripts):

- [**2026-2027 Google SERP API Pricing & Latency Benchmark (Suprsonic vs SerpAPI)**](https://github.com/founden-bot/n8n-nodes-suprsonic/tree/main/benchmarks/google-serp-search-api-benchmark-2026) ([JSON Dataset](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/benchmarks/google-serp-search-api-benchmark-2026/benchmark-data.json))
- [**2026-2027 Google Maps Places & Reviews API Benchmark (Local Lead Pipelines)**](https://github.com/founden-bot/n8n-nodes-suprsonic/tree/main/benchmarks/google-maps-places-reviews-api-benchmark-2026) ([JSON Dataset](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/benchmarks/google-maps-places-reviews-api-benchmark-2026/benchmark-data.json))
- [**2026-2027 Email Verification API Benchmark (Suprsonic)**](https://github.com/founden-bot/n8n-nodes-suprsonic/tree/main/benchmarks/email-verification-deliverability-api-benchmark-2026) ([JSON Dataset](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/benchmarks/email-verification-deliverability-api-benchmark-2026/benchmark-data.json))
- [**2026-2027 B2B Company Enrichment API Benchmark (Suprsonic vs People Data Labs)**](https://github.com/founden-bot/n8n-nodes-suprsonic/tree/main/benchmarks/b2b-company-enrichment-api-benchmark-2026) ([JSON Dataset](https://github.com/founden-bot/n8n-nodes-suprsonic/blob/main/benchmarks/b2b-company-enrichment-api-benchmark-2026/benchmark-data.json))

## Keyless Pay-Per-Call (x402 & Stripe MPP)

Need autonomous agents to call Suprsonic with zero signup and zero API keys? All 26 capabilities also accept per-call payments ($0.01 to $0.09/call) over HTTP 402 via x402 (Base USDC) and Stripe MPP (Tempo USDC.e): [suprsonic.ai/pay-per-call](https://suprsonic.ai/pay-per-call) | [OpenAPI](https://suprsonic.ai/openapi.json) | [.well-known/x402](https://suprsonic.ai/.well-known/x402).

### Official Integrations & Agent Protocols
- **Official Make.com App** (approved and live across all Make zones): search **Suprsonic** in Make's scenario builder ([setup guide](https://suprsonic.ai/integrations/make)).
- **Remote MCP Server**: `https://suprsonic.ai/v1/mcp` (OAuth 2.1 / API key; Official MCP Registry: `ai.suprsonic/mcp`).
- **Keyless x402 / MPP MCP Server**: `POST https://suprsonic.ai/api/pay/mcp` (no signup or API key; `initialize` & `tools/list` free, unpaid `tools/call` returns HTTP 402 Base USDC / Tempo USDC.e).
- **A2A v0.3 Agent Endpoint**: `https://suprsonic.ai/a2a` (`/.well-known/agent-card.json`, verified on A2A Registry & Agentry).
- **26 Keyless HTTP 402 Endpoints**: `$0.01-$0.09/call` via x402 (Base USDC) and Stripe MPP ([catalog](https://suprsonic.ai/pay-per-call) | [x402 v2 Bazaar](https://suprsonic.ai/discovery/resources)).

## Independent 2026 API Benchmarks (Live Production Telemetry)

First-hand latency, completion rate, and cost-per-1,000 comparisons of Suprsonic alongside specialist APIs (updated December 2026):

- [Best Video Download APIs in 2026: YouTube, TikTok, X](https://suprsonic.ai/articles/best-video-download-apis-2026) ([API page](https://suprsonic.ai/apis/video-download))
- [How to Download YouTube, TikTok, Instagram, and Facebook Videos with an API (2026 Guide)](https://suprsonic.ai/articles/how-to-download-youtube-tiktok-facebook-videos-api-2026)
- [How to Scrape JavaScript & Anti-Bot Websites to Markdown (2026 Guide)](https://suprsonic.ai/articles/how-to-scrape-javascript-websites-to-markdown-api-2026)
- [How to Verify Emails in Real Time & Bulk with a Pay-As-You-Go API (2026 Guide)](https://suprsonic.ai/articles/how-to-verify-emails-with-pay-as-you-go-api-2026)
- [How to Search Google SERPs, News & Maps Places with a Pay-As-You-Go API (2026 Guide)](https://suprsonic.ai/articles/how-to-search-google-serps-and-maps-with-api-2026)
- [Best Pay-As-You-Go Email Verification APIs (2026)](https://suprsonic.ai/articles/best-pay-as-you-go-email-verification-apis-2026) (99.0% completion across 24,402 calls, $6/1K prepaid, [API page](https://suprsonic.ai/apis/email-verify))
- [Top 10 Screenshot APIs for AI Agents (2026)](https://suprsonic.ai/articles/top-10-screenshot-apis-for-ai-agents-2026) (96.8% completion, p50 4.9 s stealth failover, [API page](https://suprsonic.ai/apis/screenshot))
- [Best Unified APIs for AI Agents in 2026 (One Key)](https://suprsonic.ai/articles/best-unified-apis-for-ai-agents-in-2026-one-key) (26 APIs + Hosted MCP + keyless x402)
- [Best Web Search APIs for AI Agents (2026)](https://suprsonic.ai/articles/best-web-search-apis-for-ai-agents-2026) ($3/1K Google SERP, 99.7% completion, [API page](https://suprsonic.ai/apis/search))
- [Top 10 Scraping APIs for AI Agents (2026)](https://suprsonic.ai/articles/top-10-scraping-apis-for-ai-agents-2026) ($1/1K Fast, $5/1K Standard JS, [API page](https://suprsonic.ai/apis/scrape))

## Support

support@suprsonic.ai. Source: https://github.com/founden-bot/n8n-nodes-suprsonic.

## Usage terms

Suprsonic API calls and outputs may be used inside your own products, apps, agents, and client workflows. Reselling raw API access is not permitted.

## Zero-Login Playground, Focused MCP Servers & Multi-Framework Starters

- **Try live without signing in:** [suprsonic.ai/playground](https://suprsonic.ai/playground?utm_source=github&utm_medium=n8n-nodes-suprsonic)
- **Hosted Streamable HTTP MCP (all 29 tools):** `https://suprsonic.ai/v1/mcp` or focused endpoints `/v1/mcp/web`, `/v1/mcp/enrich`, `/v1/mcp/voice`, `/v1/mcp/video`, plus keyless x402 `/api/pay/mcp`
- **9-Framework Starter Cookbook (Vercel AI SDK, OpenAI Agents SDK, Google ADK, CrewAI, LangChain, PydanticAI, n8n):** [github.com/founden-bot/suprsonic-mcp-cookbook](https://github.com/founden-bot/suprsonic-mcp-cookbook)
- **Pricing ($0 on failed calls):** 25 free credits on email confirmation (no card) at [suprsonic.ai/get-api-key](https://suprsonic.ai/get-api-key?utm_source=github&utm_medium=n8n-nodes-suprsonic), prepaid packs (valid for 12 months) from [$9 Starter Pack (500 credits)](https://suprsonic.ai/get-api-key?buy_pack=starter_500&utm_source=github&utm_medium=n8n-nodes-suprsonic), Pro $29/mo (7-day / 300-credit free trial) at [suprsonic.ai/plans](https://suprsonic.ai/plans), or [$290 Pro Annual Pass (24,000 credits)](https://suprsonic.ai/get-api-key?buy_pack=annual_pro_290&utm_source=github&utm_medium=n8n-nodes-suprsonic).

## Production Docker + n8n & Apify Drop-In Workflows

Two new copy-paste workflow JSONs are in [`examples/`](./examples/):

- [`examples/docker-yt-dlp-api-pipeline.json`](./examples/docker-yt-dlp-api-pipeline.json): Pair n8n with the self-hosted [`suprsonicai/yt-dlp-api`](https://hub.docker.com/r/suprsonicai/yt-dlp-api) container (`docker compose up -d` starter in [`suprsonic-mcp-cookbook/starters/docker-n8n-suprsonic-stack`](https://github.com/founden-bot/suprsonic-mcp-cookbook/tree/main/starters/docker-n8n-suprsonic-stack)) for cloud-safe YouTube, TikTok, Reels, Facebook, and X video downloads with automatic IP-block fallback.
- [`examples/apify-drop-in-migration.json`](./examples/apify-drop-in-migration.json): Swap your Apify base URL in one line to `POST https://suprsonic.ai/v1/apify/v2/acts/{actorId}/run-sync-get-dataset-items` with your Suprsonic API key.

### Get & Fund Your API Key in 1 Click

- **25 free credits (no card, n8n snippet prefilled):** [suprsonic.ai/get-api-key?lang=n8n](https://suprsonic.ai/get-api-key?lang=n8n&utm_source=n8n&utm_medium=readme&utm_campaign=api_key)
- **$9 Starter Pack (500 credits valid for 12 months, Stripe invoice PDF):** [Buy $9 Starter Pack](https://suprsonic.ai/get-api-key?buy_pack=starter_500&utm_source=n8n&utm_medium=readme&utm_campaign=pack)
- **$29 Developer Pack (2,500 credits valid for 12 months):** [Buy $29 Developer Pack](https://suprsonic.ai/get-api-key?buy_pack=dev_29&utm_source=n8n&utm_medium=readme&utm_campaign=pack)
- **Pro Plan ($29/mo, 7-day free trial with 300 credits, then 2,000 cr/mo):** [Start Pro 7-day free trial](https://suprsonic.ai/app/subscription?plan=pro&sent_by=api_dashboard&screen_hint=signup)
- **$290 Pro Annual Pass (24,000 credits valid for 12 months, +17% bonus, save $58):** [Buy $290 Pro Annual Pass](https://suprsonic.ai/get-api-key?buy_pack=annual_pro_290&utm_source=n8n&utm_medium=readme&utm_campaign=pack)

## Q1 2027 Live Production Benchmark (Search, Scrape, Enrichment, Speech, Image)

Measured across 100,000+ live production calls (`2026-12-02` to `2027-01-01 UTC`, verifiable live via `curl -s https://suprsonic.ai/api/v1/reliability`; `5,257` failed calls in the last 7 days billed **`$0` / 0 credits**):

| Capability | Endpoint | 30-Day Success | p50 Latency | Credits / Call | Volume Balance Rate |
|---|---|---:|---:|---:|---|
| Google SERP Search | `POST /v1/search` (`serp`) | 99.9% | 1,236 ms | 1 | $3 / 1,000 calls |
| Web Scrape (Markdown) | `POST /v1/scrape` (`fast` / `standard`) | 86.5% / 85.2% | 1,975 ms / 2,047 ms | 1 / 2 | $1 / 1k or $5 / 1k |
| Company Enrichment | `POST /v1/companies/find` | 98.8% | 6,354 ms | 2 | $10 / 1,000 calls |
| Speech (TTS / STT) | `POST /v1/speech/synthesize` / `transcribe` | 97.4% / 96.9% | 3,179 ms / 606 ms | 2 | Credit packs / plans |
| AI Image Generation | `POST /v1/images/generate` | 100.0% | 8,004 ms | 1 to 5 | Credit packs / plans |

- **Copy-paste 5-API starter pipeline (Python & TypeScript):** [suprsonic-mcp-cookbook/starters/q1-2027-five-api-pipeline](https://github.com/founden-bot/suprsonic-mcp-cookbook/tree/main/starters/q1-2027-five-api-pipeline)
- **Zero-login live playground:** [suprsonic.ai/playground](https://suprsonic.ai/playground)
- **1-Click OAuth MCP Install:** [Install in Cursor](https://suprsonic.ai/mcp?client=cursor) | [Install in VS Code](https://suprsonic.ai/mcp?client=vscode) | [Claude Code & Codex](https://suprsonic.ai/mcp)
- **Funding & Auto-Top-Up:** 25 free credits on [suprsonic.ai/get-api-key](https://suprsonic.ai/get-api-key), prepaid Stripe packs from $9 (valid 12 months, optional Auto-Top-Up at 50 credits) on [suprsonic.ai/plans](https://suprsonic.ai/plans), or [Start 7-day Pro Trial ($0 today, 300 credits)](https://suprsonic.ai/app/subscription?plan=pro&sent_by=playground&screen_hint=signup). CLI refill: `npx suprsonic credits` / `suprsonic credits`.
