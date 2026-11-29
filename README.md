# TrendPilot

**Safe trending topics, turned into post ideas a small business can actually use.**

TrendPilot is a proof of concept built for ENTI 633 (Haskayne School of Business, University of
Calgary). It finds what's trending on YouTube in Canada, filters out anything a family-friendly
brand shouldn't touch, scores each remaining trend for fit with the business, and writes three
original post ideas the owner can edit, approve and schedule.

The demo business is **Rise & Grind Bakery**, a fictional bakery and cafe in Calgary.

**Live demo:** [trendpilot-rho.vercel.app](https://trendpilot-rho.vercel.app/) (deployed on Vercel)

![Dashboard: safe trends ranked by fit](docs/screenshots/1-dashboard.png)

## The problem

Small business owners know trends drive attention, but they don't have time to watch what's
trending, judge whether it's safe for their brand, and turn it into a post while it's still
relevant. Jumping on the wrong trend (a tragedy, a political story) can damage a local brand
overnight. TrendPilot does the watching, filtering and first draft; the owner stays in control of
what gets posted.

On instructor advice, we narrowed trend discovery to **YouTube**, one industry (a local bakery/cafe)
and safe trends only (see [docs/decisions.md](docs/decisions.md)). YouTube remains the source for
trend discovery. Post ideas can target the channels a business lists in its profile; the connection
framework includes YouTube and X alongside Facebook, Instagram and TikTok as future analytics
destinations.

## Features

| | |
|---|---|
| **Brand profile** | Prefilled for the demo bakery: products, values, tone, audience, platforms, opening hours and topics to avoid. Editable and saved in the browser, with a one-click reset. |
| **Appearance customization** | Choose background, panel, text-field, and button colors; select a font and text color; and add an optional logo. Save changes to apply them. Preferences stay in the current browser. |
| **Dashboard and safe trend list** | YouTube is currently the only live trend source. Sort safe videos by brand fit, views, velocity or engagement. An optional panel shows clearly labeled synthetic content examples for other platforms; these are not live trends or account data. “Get post ideas” opens the selected trend. Each real trend passes a four-layer safety filter and shows a fit score, reason, source link and public engagement signals. |
| **Filtered out panel** | Every excluded trend is listed with the layer that caught it and why, so the filter is transparent. |
| **Post ideas** | Pick a trend to get **3 original post concepts**: hook, caption, visual idea, hashtags, platform and posting window. Every field is editable. |
| **Human approval** | Nothing is posted automatically. "Approve & save to calendar" is the only way a post moves forward. |
| **Content calendar** | Week view of approved posts. Edit or delete a saved post, or **Mark posted** to record speed to market. Scheduling reminders flag past dates, repeated trend/date pairs, weekday mismatches, and time-sensitive, availability, or allergen claims. |
| **Social connections** | Review the YouTube, X, Facebook Page, Instagram Professional, and TikTok connection setup requirements and planned read-only insights. OAuth is not active; the page does not request or store credentials. |
| **Value metrics** | Filter by posting channel, compare channel summaries, and enter per-post results. A separate manual-fetch tab demonstrates cross-channel aggregation across YouTube, X, Facebook, Instagram and TikTok with clearly labeled synthetic numbers. |
| **API & token setup** | Lists future server-side credential names and account authorization requirements. It does not accept secrets; provider connections are not implemented. |
| **Works offline for demos** | Runs from a saved YouTube snapshot and cached AI results, so the presentation doesn't depend on any API being reachable. |

## Screenshots

| Filtered out, with reasons | Post ideas, editable |
|---|---|
| ![Filtered out panel](docs/screenshots/2-filtered-out.png) | ![Trend page with three post ideas](docs/screenshots/3-trend-ideas.png) |

| Content calendar | Value metrics (sample numbers) |
|---|---|
| ![Week view calendar](docs/screenshots/5-calendar.png) | ![Metrics page](docs/screenshots/6-metrics.png) |

![Brand profile](docs/screenshots/4-profile.png)

Screenshots are generated from the running app with `npm run screenshots`.

## How it works

```mermaid
flowchart LR
  subgraph Browser
    P[Brand profile<br/>localStorage]
    D[Dashboard]
    T[Trend page]
    C[Calendar + metrics<br/>localStorage]
    X[Connections scaffold<br/>no OAuth yet]
    K[API setup guidance<br/>no secret entry]
  end

  subgraph "Next.js server (route handlers)"
    AT["POST /api/trends"]
    AG["POST /api/generate"]
    Y[lib/youtube<br/>snapshot loader / live fetch]
    S[lib/safety<br/>4-layer filter]
    F[lib/generate<br/>fit scoring]
    G[lib/generate<br/>concepts + originality check]
  end

  subgraph Data
    SN[(data/youtube-snapshot.json)]
    CA[(data/cache/*.json<br/>safety, fit, concepts)]
  end

  YT[[YouTube Data API v3]]
  LLM[[Anthropic API<br/>Claude Sonnet 5.5]]

  P --> D --> AT
  T --> AG
  AT --> Y --> S --> F
  AG --> S
  AG --> G
  Y -- DEMO_MODE=true --> SN
  Y -. DEMO_MODE=false .-> YT
  S --> CA
  F --> CA
  G --> CA
  S -. cache miss .-> LLM
  F -. cache miss .-> LLM
  G -. cache miss .-> LLM
  T -- Approve & save --> C
```

### The safety filter

A trend must pass **all four layers**, in order. Only trends that pass layers 1–3 reach the LLM.

1. **Category allowlist:** Howto & Style, Entertainment, Comedy, People & Blogs, Music, Sports, Pets & Animals. Never News & Politics or Nonprofits & Activism.
2. **Keyword blocklist** ([lib/safety/blocklist.ts](lib/safety/blocklist.ts)): violence, tragedy, politics, legal trouble, profanity.
3. **The profile's topics to avoid**, turned into keywords.
4. **LLM safety check** returning `{ safe, reason }`. **When unsure, it marks the trend unsafe**, and so do errors, timeouts and refusals.

### LLM safeguards

- All LLM calls run server-side only. The API key never reaches the browser.
- Structured JSON output, validated with **zod**, a **30 s timeout**, one retry, and a **friendly error message** in the UI.
- **Prompt-injection defence:** video titles and tags are untrusted. They go only into a delimited `<trend_data>` block with tag characters neutralised, and the system prompt tells the model to treat them as data. The owner's profile gets the same treatment in a `<brand_profile>` block.
- **Originality is enforced in code:** a concept that contains the video's title or names the channel is rejected and regenerated.

### Tech stack

Next.js 16 (App Router, TypeScript), Tailwind CSS 4, shadcn/ui, zod, Anthropic TypeScript SDK,
YouTube Data API v3, Vitest, Playwright. No database: JSON files for trend data and caches,
localStorage for the profile, appearance preferences, calendar and metrics.

## Setup

**Requirements:** Node.js 20+ and npm. An Anthropic API key is optional for the demo.

```bash
git clone https://github.com/ckarp333-boop/trendpilot.git
cd trendpilot
npm install
cp .env.example .env.local      # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev                     # open http://localhost:3000
```

With `DEMO_MODE=true` (the default) the app reads the saved snapshot and cached AI results.
**The demo profile works without API keys, and live AI is disabled by default.** Fresh AI scores,
safety checks and ideas can make paid Anthropic requests only when both `ANTHROPIC_API_KEY` and
`ALLOW_LIVE_AI=true` are set in the server environment. Leave the flag false for presentations,
tests and ordinary demo use. Cached results continue to work while live AI is disabled.

| Variable | Needed for |
|---|---|
| `ANTHROPIC_API_KEY` | Live AI for an edited profile, and the `cache:*` scripts ([console.anthropic.com](https://console.anthropic.com)) |
| `ALLOW_LIVE_AI` | Must be exactly `true` to allow any Anthropic request; defaults to `false`. Server-side only. |
| `YOUTUBE_API_KEY` | `DEMO_MODE=false` and `npm run fetch:youtube` ([Google Cloud Console](https://console.cloud.google.com), a "Public data" API key) |
| `DEMO_MODE` | `true` = saved snapshot, no YouTube calls (default) |
| `ANTHROPIC_MODEL` | Model ID, default `claude-sonnet-5-5` |

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright end-to-end tests (builds and starts the app; run `npx playwright install chromium` once first) |
| `npm run build` | Production build |
| `npm run screenshots` | Regenerate the README screenshots |
| `npm run fetch:youtube` | Refresh the YouTube snapshot (needs `YOUTUBE_API_KEY`) |
| `npm run refresh:stats` | Refresh only the counts (views, likes, comments, subscribers) for the videos already in the snapshot. Titles stay the same, so cached AI results stay valid (2 quota units) |
| `npm run cache:safety` | Re-run the AI safety check on the snapshot and save verdicts (paid; needs the key and `ALLOW_LIVE_AI=true`) |
| `npm run cache:generate` | Re-generate demo fit scores and post ideas (paid; needs the key and `ALLOW_LIVE_AI=true`) |

The cache scripts make paid AI calls. Set `ALLOW_LIVE_AI=true` intentionally before running them;
they also need `ANTHROPIC_API_KEY`. After refreshing the snapshot, run `cache:safety` and then
`cache:generate` so the demo works offline. Set the flag back to `false` afterward.

## Test evidence

- **214 unit tests** (Vitest): safety layers, engagement signals, prompt injection, schema validation, retries and timeouts with a mocked LLM, API error handling, snapshot loading, strict metrics validation, the live-AI guard, scheduling warnings, appearance preferences, channel restoration, and dashboard sorting.
- **14 end-to-end tests** (Playwright) passed on the project Mac. They cover the full **profile → trend → generate → save → calendar** flow with live AI disabled, plus response headers, a 375px viewport, invalid metrics, calendar editing, profile validation, direct trend navigation, dashboard sorting, synthetic example disclosure, and the post-ideas link.
- **Five QA findings fixed** on `docs/rubric-final-polish`: calendar regression data now uses the current week's Saturday; social connection cards clearly state they are mock-ups and unused platform credential placeholders were removed; schedule warning matching was refined; channel overview reflects configured destinations; and saved appearance settings apply before hydration with improved panel text contrast. Verification: **214 unit tests**, **14 end-to-end tests**, lint and production build passed. See [the QA follow-up](docs/test-evidence/qa-bug-fixes-2026-11-29.md).
- **Security QA updates:** security remediation was merged into team `main` at `013c2aa`. It added baseline response headers, hardened profile and metrics validation, improved calendar warnings and saved-post editing, and made malformed `/api/trends` JSON return `400`. The changes have unit and browser-test coverage; no paid AI calls were made. Detailed evidence is in [the security QA report](docs/test-evidence/security-qa-remediation-2026-11-28.md).
- **Security checks:** `npm audit --audit-level=moderate` reported 0 vulnerabilities. Local production checks confirmed the configured headers and a `400` response to malformed JSON. A Vercel spot check on 2026-11-29 found `Access-Control-Allow-Origin: *` on the homepage, but not on the tested `/api/trends` preflight or malformed `/api/trends` and `/api/generate` POST responses (both returned `400`). The source of the homepage header is unresolved. The API routes have no authentication or application-level rate limiting. Keep `ALLOW_LIVE_AI=false` and `DEMO_MODE=true`; before enabling paid calls, configure Vercel Firewall rate limits and a low Anthropic spend limit. Production environment values were not inspected.
- **Live LLM runs:** the safety filter kept 12 of 38 trending videos and caught **both prompt-injection probes**. Fit scores ranged from 8 to 62.

The latest local verification also passed lint and the production build. Full details, including QA limitations, are in
[docs/test-evidence/security-qa-remediation-2026-11-28.md](docs/test-evidence/security-qa-remediation-2026-11-28.md)
and the [test evidence index](docs/test-evidence/README.md).

## Known limitations

- **Snapshot, not live:** the demo uses YouTube's most-popular chart for Canada captured on 2026-11-28 (UTC). Trends go stale quickly; refreshing the trend list needs a YouTube key and two cache scripts.
- **YouTube's category filter is loose:** some videos arrive in categories we didn't request. We use each video's own category, so the allowlist still applies correctly.
- **The safety filter is deliberately cautious.** Keywords can't read context (for example "Attacking the weekend" is blocked), and the AI rejects vague titles. Only 12 of 38 trends survive. It can still make mistakes, which is why every post needs human approval.
- **Engagement signals are rough guides.** They are simple maths on public counts, shown next to the fit score but not used in the ranking. The highlight thresholds (100K views/hr, 4% engagement, 10× reach) are rules of thumb, not benchmarks. YouTube rounds subscriber counts, and some creators hide likes.
- **Fit scores and ideas are AI-generated** and can be generic or miss local nuance. They're starting points, not finished posts.
- **Live AI is opt-in and may incur charges.** `ALLOW_LIVE_AI` defaults to `false` and is checked
  on the server for every Anthropic request. With it off, cached demo results still work; profiles
  without cached results show that fresh results are unavailable. The fictional Rise & Grind demo profile has saved examples; edited profiles do not have matching saved scores or post ideas.
- **Narrow discovery scope:** trend prompts and the demo profile are tuned for a bakery/cafe and YouTube trends. Post destinations are profile-configurable; the connection framework lists YouTube, X, Facebook, Instagram and TikTok.
- **Browser-only storage:** the profile, appearance preferences, calendar and metrics live in this browser's localStorage. There's no login, no sync between devices, and clearing site data erases them. Uploaded logos stay in the browser and are limited to PNG, JPEG or WebP images up to 1 MB.
- **Social account linking is a framework only:** the Connections page documents setup needs for YouTube, X, Facebook Pages, Instagram Professional accounts and TikTok, but OAuth, developer app approval, API retrieval, and account-token storage are not implemented. Connect buttons remain disabled. No platform account credentials are requested or stored.
- **Manual fetch is synthetic:** the Metrics page can demonstrate an aggregate refresh across YouTube, X, Facebook, Instagram and TikTok using fixed sample data. It is labeled synthetic and does not overwrite manual values or contact the platforms.
- **API setup is guidance only:** `.env.example` contains only variables used by the current app. The existing `YOUTUBE_API_KEY` is only for public trend discovery. The setup page intentionally has no secret-entry form. Account tokens must be obtained through OAuth and stored server-side after authentication and a secure persistence layer exist.
- **Metrics are owner-entered:** the Metrics page filters and summarizes results by post destination, but keeps those values in this browser. Live platform analytics require approved platform apps and permissions, a server-side authorization flow, and secure persistent token storage; those results are not currently fetched.
- **Edited profiles have no cached AI results.** Fresh scores and ideas require a deliberate server-side live-AI configuration and may incur API cost. No paid calls are required for the cached demo.
- **Security headers, CORS and API abuse controls:** the app sets a baseline Content Security Policy and standard browser security headers. The CSP allows inline scripts and styles for Next.js hydration and the current UI; this is not a nonce-based strict CSP. On 2026-11-29, a deployed homepage check returned `Access-Control-Allow-Origin: *`; the tested API preflight and malformed API POST responses did not. The homepage header's source is not known. The public API routes have no authentication or application-level rate limiting. This proof of concept keeps paid live AI disabled by default; verify production settings and add Vercel Firewall rate limits and provider spend limits before enabling live calls.
- **Theme follows the system setting** (light or dark) by default. Users can customize button, background, panel, form-field and font colors, plus font family; the page adjusts text and panels for contrast unless the user picks a font color.

## Data sourcing disclaimer

- **Trend data** comes from the public **YouTube Data API v3** (`videos.list`, `chart=mostPopular`, `regionCode=CA`). We store only each video's title, channel name, category, view, like and comment counts, publish date, link and up to 10 tags, plus the channel's public subscriber count (from `channels.list`; the channel ID is used for the lookup and then dropped). **@mentions of individuals are stripped.** No descriptions, comment text, thumbnails or viewer data are collected. Video titles and channel names belong to their creators and are shown only to identify the trend and link to its source.
- TrendPilot is **not affiliated with or endorsed by YouTube or Google.** Use of the API is subject to the YouTube API Services Terms of Service.
- **Rise & Grind Bakery is fictional.** All profile details, test fixtures and sample metrics are synthetic. No real customer or personal data is used.
- Generated post ideas are original text that references only a trend's general theme. They do not copy titles, creators' content, lyrics or trending audio.

## AI-use disclosure

- **In the product:** TrendPilot uses **Anthropic's Claude Sonnet 5.5** (via the Anthropic API) for the safety check, fit scoring and post ideas. All AI output is labelled as AI-generated and requires human approval before use.
- **In development:** the team used **Claude Code** (Anthropic's coding assistant) to scaffold the app, write code and tests, run the build and tests, and draft documentation, working milestone by milestone from our build plan ([BUILD_PLAN.md](BUILD_PLAN.md)) and project rules ([CLAUDE.md](CLAUDE.md)). Team members set the scope and requirements, reviewed and merged every pull request, made the product decisions, and tested the app.
- Prompts that shaped the product are logged in [docs/prompt-log.md](docs/prompt-log.md). Problems and fixes are in [docs/dev-log.md](docs/dev-log.md). Scope and design decisions are in [docs/decisions.md](docs/decisions.md).

## Team contribution statement

The project combined foundational software development, collaborative testing and iteration, and
product communication. The roles below reflect the work performed; testing, demo production and
documentation included shared contributions.

| Team member | Project role | Contributions |
|---|---|---|
| Christopher Henry | Primary Feature Developer, QA & Security Remediation | Led the post-foundation feature builds and enhancements: appearance customization, paid-AI and scheduling safeguards, security QA remediation, and the social connections and synthetic cross-channel metrics framework. Tested and refined the foundational application with Conor and Jett, then partnered with Conor on corrections, iteration, improvements, and final testing. |
| Conor Karperien | Foundational Software Developer | Built the foundational code. Tested and refined it with Christopher and Jett, then partnered with Christopher on corrections, iteration, improvements, and final testing. |
| Eric Pryor | Product Demo & Communications | Partnered with Jett to produce the product demo video, LinkedIn write-up, and project documentation. |
| Jett Tuchscherer | QA Testing & Product Communications | Tested and refined the application with Conor and Christopher. Partnered with Eric to produce the product demo video, LinkedIn write-up, and project documentation. |

## Licence

MIT. See [LICENSE](LICENSE).
