# BriefReady (BriefMap)

> **Turn messy client messages into evidence-backed project briefs—100% locally in the browser, with zero silent assumptions..**

BriefReady is a deterministic, local-first project brief analyzer built for freelancers, agencies, and small product teams. Paste an unstructured WhatsApp message, email, or call note (in English or Hinglish), and BriefReady classifies the project type, evaluates it against a type-specific Decision Map (`Confirmed` / `Unclear` / `Missing`), calculates a weighted Readiness Score, and generates Blocker-first client follow-up questions ready for WhatsApp or Markdown export.

---

## Core Principles

1. **Zero Runtime AI / Privacy by Default:** All classification, pattern matching, scoring, and brief generation run deterministically in TypeScript inside your browser. Client messages never leave your device (`localStorage` only). *(An optional opt-in backend AI fallback exists in `backend/` and is disabled by default.)*
2. **No Silent Assumptions:** Every `Confirmed` and `Unclear` checkpoint stores an exact character-offset citation (`start`, `end`, `text`) from the original request. Unsettled slots explicitly default to **`To be confirmed`**.
3. **Explicit, Lockable Project Types:** When keyword scores are close (`margin ≤ 2`), BriefReady surfaces the top two candidates instead of guessing. When you choose a type manually, it stays locked across re-analyses.

---

## Features

### 1. Deterministic Project-Type Classifier
- Supports **6 project types** out of the box:
  - `website` (marketing sites, ecommerce/Shopify/Webflow/WordPress, landing pages, portfolios)
  - `mobile-app` (iOS, Android, cross-platform apps)
  - `logo-branding` (logos, brand guidelines, packaging, rebrands)
  - `video` (reels, YouTube explainers, promo/highlight edits)
  - `automation-data` (n8n, Zapier, Make, scrapers, Excel/CSV pipelines, webhooks, CRM syncs)
  - `generic` (universal fallback map for audits, events, pitch decks, and custom work)
- **Context & Hinglish Guards:** Prevents false switches such as Hindi *"200 logo ke liye"* (meaning *people*) triggering `logo-branding`, or integration targets like `"used on website"` / `"website form"` / `"Shopify stores"` overriding branding or automation workflows.
- **Manual Lock (`🔒 Locked`):** Selecting a type from the dropdown locks it across **Analyze Request** clicks and shows a non-destructive suggestion pill if another type scores higher.

### 2. Type-Specific Decision Maps (12–14 Checkpoints Each)
Each project type loads its own JSON decision map (`shared/schemas/*.json`) prioritized into **Blocker** (`weight = 3`), **Important** (`weight = 2`), and **Nice** (`weight = 1`) checkpoints:
- **Two-Pass Slot Matcher:**
  1. **Pass 1 (`Confirmed`):** Matches concrete dates, deliverables, budgets, tools, and specs with exact quote offsets.
  2. **Pass 2 (`Unclear`):** Flags vague adjectives (`"modern"`, `"clean"`), relative/quarter timelines (`"Q3 2026"`, `"next weekend tak"`, `"end of month"`, `"end of year"`, `"2 din me"`, `"jaldi"`, `"Diwali se pehle"`), and unpriced rate requests (`"rate batao"`).
  3. **Pass 3 (`Missing`):** Marks unmatched slots as `Missing` and fills the brief with `"To be confirmed"`.
- **Span & Format Hardening:**
  - Token-boundary expansion prevents mid-word/mid-number slicing (e.g., `~10,000 rows/day`, `Dashboard`, `(~8,000 SKUs/day)`).
  - Balances parentheses on multi-item lists and strips trailing punctuation/connectors (e.g., `$4,500`, `Rs 80,000`, `₹1,20,000/month`).
  - Supports Indian & symbol-less budgets (`15k`, `25000 budget`, `1.5 lakh`, `Budget 5000`).
  - Uses directional prepositions in `automation-data` so `"into Airtable"` maps to **Output Destination** (not Input) and `"error webhooks to Teams"` routes to **Error Handling** (not Trigger).

### 3. Three-Column Editorial Workspace (`#/analyzer`)
- **Column 1 — Client Request:** Auto-expanding textarea, one-click **Quick Sample** chips (*WhatsApp E-commerce*, *Hinglish Reel Edit*, *n8n Automation*), and **Highlighted Citations** linking green (`Confirmed`) and amber (`Unclear`) spans to Decision Map items.
- **Column 2 — Decision Map:** Filter tabs (`All`, `Confirmed`, `Unclear`, `Missing`), clickable rows that scroll to and highlight the exact quote in Column 1, and **Confirm value inline** on `Unclear` items to promote them to `Confirmed` and recalculate the Readiness Score immediately.
- **Column 3 — Brief & Questions:**
  - Inline-editable **Structured Brief** fields (persisted per project type in `localStorage`).
  - Interactive **Deliverables Checklist**.
  - Blocker-first **Questions to Ask Client** with quoted follow-ups for unclear phrases, per-question include/exclude checkboxes, and an **English / Hinglish** toggle.
  - Export actions: **Copy brief**, **Copy questions**, **Copy for WhatsApp** (`*bold*` WhatsApp formatting), **Download `.md`**, and **Print** (print-ready stylesheet), with clipboard fallback and `✓ Copied` confirmation state.

### 4. Dashboard & Local Persistence (`#/dashboard`)
- Displays your active saved draft with project type badge, open blockers count, Readiness progress bar, last-edited timestamp, **+ New Analysis**, and **Continue Brief →**.
- Quiet footer bar with two-step inline **Delete my data → Confirm delete** confirmation to wipe `localStorage`.

---

## How to Use (Step-by-Step)

1. **Open the Analyzer:** Navigate to `#/analyzer` (or click **Open Analyzer →** from the Home page).
2. **Paste or Pick a Sample:**
   - Paste any client message (up to 10,000 characters) into **Client Request**, or click one of the **Try sample** chips when the input is empty.
   - *(Optional)* Choose a specific **Project type** from the header dropdown beforehand if you want to lock it before running.
3. **Click `Analyze Request`:**
   - The top-right **Readiness Meter** updates with the weighted `% Ready` score and open `Blocker` count.
   - If keyword scores are close, pick between the top two suggested types in the header banner.
4. **Inspect Citations & Triage Blockers:**
   - Use the **Decision Map** filter tabs (`Unclear` / `Missing`) to focus on gaps.
   - Click any row to highlight its exact phrase inside **Highlighted Citations**.
   - On an `Unclear` item, click **Confirm value inline**, type the clarified detail (e.g., an exact calendar date), and press **Enter** or **Confirm** to immediately promote it to `Confirmed`.
5. **Refine Brief & Send Client Questions:**
   - Click any field in **Structured Brief** to edit details inline before exporting.
   - Under **Questions to Ask Client**, switch between **English** and **Hinglish**, uncheck any questions you do not need to ask, and click **Copy for WhatsApp** to paste formatted `*bold*` follow-up questions directly into chat—or use **Download `.md`** / **Print** for documentation.

---

## Project Structure

```text
BriefReady/
├── frontend/                  # React 18 + Vite + TypeScript SPA
│   ├── index.html
│   ├── src/
│   │   ├── engine/            # Pure TypeScript BriefMap Decision Engine
│   │   │   ├── types.ts       # Core engine interfaces
│   │   │   ├── schemas.ts     # Schema adapter & aliases
│   │   │   ├── classifier.ts  # Weighted classifier + context guards
│   │   │   ├── matcher.ts     # Two-pass matcher + span normalization
│   │   │   ├── scorer.ts      # Readiness scorer & Blocker-first ranker
│   │   │   ├── exporter.ts    # Markdown, English/Hinglish & WhatsApp formatters
│   │   │   └── index.ts       # `runBriefMapEngine` entry point
│   │   ├── features/
│   │   │   └── analyze.ts     # UI adapter + inline slot promotion
│   │   ├── services/
│   │   │   └── storage.ts     # localStorage draft persistence
│   │   ├── components/        # Analyzer, Decision Map, Brief, Checklist, ExportBar
│   │   ├── pages/             # Home, Analyzer, Dashboard, Login, Register, NotFound
│   │   └── styles/            # Warm Editorial Paper CSS tokens & layouts
│   └── tests/                 # Vitest unit & QA integration suites (74 tests)
├── shared/
│   ├── constants/keywords.ts  # Weighted keyword tables & close-margin threshold
│   ├── schemas/               # 6 JSON decision maps (12–14 slots each)
│   └── types/index.ts         # Shared TypeScript contracts
├── backend/                   # Optional opt-in Express AI classification fallback
├── docs/                      # Architecture, problem statement, setup & roadmap docs
└── .env.example               # Optional environment configuration
```

---

## Getting Started

### Prerequisites
- **Node.js 20+** and **npm**

### Install & Run Locally

```bash
# Install dependencies (frontend workspace)
cd frontend
npm install

# Start the development server (http://localhost:5173)
npm run dev
```

*(From the repository root, you can also run `npm install` and `npm run dev:frontend`.)*

### Run Tests & Production Build

```bash
cd frontend

# Run all Vitest test suites (classifier, engine, 21-case QA audit, Part 1 fixes)
npm test

# Typecheck (tsc --noEmit) and build production bundle into frontend/dist/
npm run build
```

### Optional AI Fallback (Disabled by Default)
BriefReady requires **zero API keys** for normal use. If you want to enable the optional backend type-suggestion fallback when keyword scores are ambiguous:
1. Copy `.env.example` to `.env` and set `VITE_ENABLE_AI_FALLBACK=true`, `ENABLE_AI_FALLBACK=true`, `GROQ_API_KEY`, and `GROQ_MODEL`.
2. Start the backend server: `npm run dev:backend` (runs on `http://localhost:4000`, proxied by Vite at `/api`).
3. Requests are only sent to `/api/classify` when the user explicitly clicks **Ask AI for type** and confirms the prompt.

---

## Extending Decision Maps

To tune existing rules or add checkpoints without changing engine code:
1. Edit the corresponding JSON file in `shared/schemas/` (`website.json`, `mobile-app.json`, `logo-branding.json`, `video.json`, `automation-data.json`, or `generic.json`).
2. Add regex strings to `patterns` (for `Confirmed`), phrase/regex strings to `vague` (for `Unclear`), a `priority` (`"Blocker" | "Important" | "Nice"`), and a follow-up `question`.
3. Update keyword weights in `shared/constants/keywords.ts` and run `npm test` to verify quote invariants (`rawText.slice(quote.start, quote.end) === quote.text`).
