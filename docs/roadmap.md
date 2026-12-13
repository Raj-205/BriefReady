# BriefReady — Solution 4: BriefMap
## 30-Day Full MVP Production Roadmap (v1.0)

> **Format:** RoadmapProductionProject v2.0 (Problem-First + System Design Edition) ke rules follow kiye gaye hain.
> **Rule:** Is roadmap me **koi bhi feature kam nahi kiya gaya** — BriefMap PDF me jo bhi capability/feature/safeguard likha hai, wo sab 30 din me build hoga.
> **Team:** 4 members — Rudraksha Kumar (Team Leader, +91 7068389796), Sandeep Kushwaha (+91 9793503500), Raj Prajapati (+91 7618951205), Sagar Gautam (+91 9628760650)
> **Key/API status (short answer):** Core app ke liye **KOI API KEY REQUIRED NAHI HAI** — 100% rule-based, browser-local. Optional AI type-detection (future work) ke liye **3 free keys possible hain** — details Section 11 + `env.example` file me.

---

## 1. Problem Statement & Solution Overview

### 1.1 Problem Statement Canvas

| Field | Content |
|---|---|
| Problem title | Incomplete project briefs causing silent assumptions between client and builder |
| One-sentence problem statement | Freelancers and small teams cannot start work confidently when a chat/email project request omits pages, features, content, deadlines or definition of done, because the tool or person silently guesses the missing details and the client and builder end up expecting different results. |
| Who has the problem | Primary: freelancers and small teams (builders). Secondary: their clients (buyers of the deliverable). |
| Where & when it occurs | Chat or email inbox, at the very first step of any project (briefing stage), every time a new request arrives. |
| Evidence it is real | Observed behaviour: project requests arrive without page counts, deadlines ("quickly", "before Diwali"), approval process or definition of done. [Source: BriefReady problem statement] |
| What users do today (workaround) | Manual reading of the request, mental guesswork, back-and-forth questions asked in random order, or starting work on assumptions. |
| Cost of the problem | Rework, missed deadlines, payment disputes, client trust loss, wasted discovery calls. |
| Why it persists | Generic checklists don't match the project type; humans forget to ask; assumptions get silently baked into the work. |
| Why now | Everything needed is now free and client-side: modern browser APIs (Clipboard, print stylesheet), static hosting free tiers, and mature local-first JS tooling — no backend cost is required to solve this. |
| Problem severity | **High** — one wrong assumption at briefing stage can cost the entire project's margin and reputation. |

### 1.2 Root Cause Summary (5-Whys chain)

1. **Why do client and builder expect different results?** → Because missing details are guessed silently.
2. **Why are they guessed silently?** → Because there is no structured list of what must be decided for *this* project type.
3. **Why is there no structured list?** → Because generic templates don't know that a website needs different decisions than a logo or a video.
4. **Why don't generic templates work?** → Because decisions are type-specific (a website needs hosting/page-list decisions; a video needs aspect-ratio/footage decisions).
5. **Root cause:** *No type-specific decision map exists that separates Confirmed (with citation), Unclear (vague wording) and Missing (undecided) — with a measurable readiness score.*

### 1.3 Solution Statement

```text
We believe BriefMap (a type-aware brief analyzer with decision maps and a readiness score)
for freelancers and small teams
will eliminate silent assumptions and reduce briefing back-and-forth
because it turns one pasted request into an editable brief that separates
Confirmed (quoted) from Unclear (vague) from Missing (undecided) per project type,
measured by: (1) 100% of Confirmed slots carry a quoted citation,
(2) readiness score + open-blocker list generated for every request in < 1 second,
(3) ranked client-questions list produced for every incomplete brief.
```

### 1.4 Solution Alternatives Considered

| Option | How it solves the problem | Pros | Cons | Why not / why chosen |
|---|---|---|---|---|
| A. Do nothing / manual reading | Human reads request and asks questions from memory | Zero build cost | Forgetful, inconsistent, silent assumptions | Not chosen |
| B. Generic checklist tool (one list for all projects) | Same question list for every request | Simple | Wrong checks for wrong type; no citations; no score | Not chosen — violates type-specific design principle |
| C. **BriefMap (chosen)** | Type detection → type-specific decision map → slot statuses with quotes → readiness score → brief + questions | Type-aware, cited, scored, no backend, private | Needs good decision maps | **Chosen** |
| D. Heavier AI-first brief generator (LLM reads the brief) | LLM extracts everything | Handles messy language | Needs API key/cost, latency, privacy risk, can hallucinate facts (violates "never present assumption as fact") | Not for MVP — offered only as *optional, opt-in* future work |

### 1.5 Problem → Solution → Feature Traceability

| Problem element | Solution mechanism | MVP feature that delivers it | Success metric |
|---|---|---|---|
| Request omits project type detail | Weighted-keyword type classifier | Classifier with shown, changeable type | Correct type on ≥ 90% of test set |
| Missing pages/features/dates | 12–15 named slots per type | Decision maps for 5 types + generic fallback | Every required capability mapped |
| Silent assumptions | Confirmed/Unclear/Missing statuses with stored quotes | Slot statuses + quote display + highlights | 100% Confirmed slots have quotes |
| Vague wording ("modern", "quickly") | Vague-word triggers per slot | Unclear flags with amber highlights | Vague triggers fire on test set |
| No progress measure | Weighted readiness score (Blocker 3 / Important 2 / Nice 1) | Score + open-blocker list in top bar | Empty request = 0% |
| No structured questions | Per-slot question templates sorted Blocker-first | Ranked questions + Copy button | Questions cover all open Blockers |
| Brief needs editing/reuse | Editable brief from confirmed details only | Editable brief, checklist, Copy, Print, Markdown export | Unsettled slots print "To be confirmed" |

---

## 2. Executive Summary

BriefMap is a **static, browser-only web app** that takes one pasted project request and produces an editable brief the client and builder can both trust. It (1) detects the project type using weighted keywords, (2) loads a type-specific decision map of ~12–15 slots, (3) marks each slot Confirmed (with quote), Unclear (vague trigger) or Missing, (4) computes a weighted Brief Readiness score, and (5) generates a deliverables checklist and Blocker-first client questions with copy/print/Markdown export. **No backend, no database, no API key, no AI at runtime** — all processing stays in the browser. Team of 4 ships the full MVP in 30 days across 7 phases.

## 3. Assumptions

- `ASSUMPTION` — Team of 4 works ~5–6 hours/day each; days are sequential calendar days.
- `ASSUMPTION` — 5 project types at launch: website, mobile app, logo & branding, video, automation/data work (+ generic fallback map).
- `ASSUMPTION` — English-language requests for v1 keyword patterns (structure is language-agnostic; patterns are data).
- `ASSUMPTION` — No user accounts, no server, no analytics beyond a privacy-friendly counter; all data in `localStorage` only.
- `ASSUMPTION` — Runtime uses no AI (as per PDF Section 11). AI-assisted type detection is **opt-in future work** and needs a free API key (see `env.example`).

## 4. Scope

### In scope (nothing reduced)
1. Paste box + original request display with amber/green highlights linked to map items
2. Weighted-keyword project-type classifier with top-2 tie-breaking choice UI (never hidden)
3. Type-specific decision maps (12–15 slots each) for 5 types + generic fallback
4. Slot status engine: Confirmed (quoted concrete value) / Unclear (vague trigger) / Missing
5. Quote storage and display for Confirmed and Unclear slots
6. Brief Readiness score: weighted share of Confirmed (Blocker 3, Important 2, Nice 1) + open Blocker list, labelled as a guide
7. Decision-map grid grouped by status; click a slot → highlights its quote
8. Editable brief built from confirmed details only; unsettled slots print "To be confirmed"
9. Deliverables checklist from confirmed details
10. Ranked client questions (Blocker first) with Copy button
11. Clipboard API copy everywhere; Markdown export; print stylesheet
12. Three-panel UI: original request | decision map | brief & checklist
13. Changeable detected type in top bar (never silently assumed)
14. Privacy safeguard: text stays in browser; no server storage
15. Testing: unit tests for classifier margins + slot matching (~30 requests across 5 types), quote invariant, score tests (empty request = 0%), manual run of PDF worked example + one non-website request
16. Accessibility, responsive layout, empty/loading/error states, production deploy on free static hosting

### Out of scope (MVP)
- User accounts, server, database, real-time collaboration
- Integrations (PDF explicitly says: none required)
- AI at runtime (optional opt-in enhancement post-MVP, needs key from `env.example`)

## 5. MVP vs Production vs V2

| Layer | MVP (30 days) | Production release (same 30 days — this is a static app, so MVP ships as production) | V2 (post-launch) |
|---|---|---|---|
| Core engine | Classifier + maps + matcher + scorer | Hardened with 30-request test suite | More types, user-made maps |
| UI | Three-panel, editable brief, questions | A11y + responsive + print/export polish | Saved brief library, share links |
| AI | None (rule-based only) | None | Opt-in AI type detection (free key, see env.example) |
| Ops | CI, deploy, smoke tests | Monitoring via host analytics, rollback = redeploy previous build | Changelog + versioned maps |

## 6. Feature Prioritization (MoSCoW + RICE)

RICE numbers are `[ESTIMATE]` based on 4-person team × 30 days; Reach = uses/week once launched; basis: single tool used at every new project briefing.

| Feature | MoSCoW | Reach | Impact | Confidence | Effort (p-d) | RICE |
|---|---|---|---|---|---|---|
| Paste + analyze request pipeline | Must | 50 | 3 | 95% | 4 | 35.6 |
| Type classifier (weighted keywords + tie UI) | Must | 50 | 3 | 85% | 3 | 42.5 |
| Decision maps for 5 types + fallback | Must | 50 | 3 | 90% | 6 | 22.5 |
| Slot matcher with vague triggers + quotes | Must | 50 | 3 | 90% | 5 | 27.0 |
| Readiness score + open Blocker list | Must | 50 | 2 | 95% | 2 | 47.5 |
| Editable brief ("To be confirmed" rule) | Must | 50 | 3 | 95% | 3 | 47.5 |
| Ranked questions + Copy | Must | 50 | 2 | 95% | 2 | 47.5 |
| Highlights linking map ↔ original text | Should | 50 | 2 | 85% | 3 | 28.3 |
| Markdown export + print stylesheet | Should | 30 | 1 | 95% | 1.5 | 19.0 |
| localStorage session persistence | Should | 40 | 1 | 95% | 1 | 38.0 |
| A11y + responsive | Should | 50 | 1.5 | 90% | 2 | 33.8 |
| Opt-in AI type detection | Won't (MVP) → V2 | 20 | 1 | 70% | 2 | 7.0 |

Ties resolved by Problem → Feature traceability (Section 1.5). Only **Must** items enter MVP days; Should items are scheduled inside MVP anyway because the PDF lists them as required capabilities — **no feature is dropped**.

## 7. System Design Diagrams

### 7.1 High-Level System Architecture (mandatory)

```mermaid
flowchart TB
    U[User - freelancer / small team] -->|HTTPS| CDN[Static host CDN - Cloudflare Pages]
    CDN --> APP[Vue 3 + Vite SPA - browser only]
    subgraph APP_INTERNAL[All processing local to browser]
        STORE[Pinia store] --> CLF[Type classifier - weighted keywords]
        STORE --> MATCH[Slot matcher - pattern engine]
        STORE --> SCORE[Readiness scorer]
        STORE --> MAPS[(JSON decision maps - bundled)]
        STORE --> BRIEF[Brief / checklist / questions builder]
        STORE --> LS[(localStorage - session only)]
    end
    APP --> OUT[Clipboard API / Markdown export / Print]
```

Node responsibilities:
- **CDN**: serves static build; no server code.
- **APP (SPA)**: single-page Vue app; orchestrates the pipeline.
- **Classifier / Matcher / Scorer**: pure TypeScript modules — deterministic, testable.
- **JSON decision maps**: bundled data files, one per project type.
- **localStorage**: remembers the current session only; nothing leaves the browser.
- **OUT**: copy to clipboard, Markdown download, print via stylesheet.

Deferred (NOT built in MVP — no-over-engineering rule): backend API, database, queue, Redis, vector DB, auth service, third-party AI calls. **No node above needs an API key.**

### 7.2 Data Flow Diagram (mandatory)

```mermaid
flowchart LR
    IN[Pasted request text] --> V[Input validation - length, type, sanitization]
    V --> CLF[Type classifier - keyword weights]
    CLF -->|margin low| TIE[Top-2 chooser - user picks]
    CLF --> DM[Load decision map for type]
    DM --> M[Slot matcher - patterns + vague triggers]
    M --> S1[Slot statuses + stored quotes]
    S1 --> SC[Readiness score - Blocker 3 / Imp 2 / Nice 1]
    S1 --> B[Brief - confirmed only, To be confirmed else]
    S1 --> C[Checklist + ranked questions]
    B --> OUT[Clipboard / Markdown / Print]
    C --> OUT
    S1 -.-> LS[(localStorage - stays on device, no PII sent anywhere)]
```

PII note: the pasted request may contain client names/phones. It is **never transmitted** — no network call carries it. localStorage can be cleared with one click.

### 7.3 Entity-Relationship Diagram (data model)

No database — but the in-memory data model must be consistent:

```mermaid
erDiagram
    SESSION ||--|| REQUEST : holds_one
    REQUEST ||--|| TYPE_DETECTION : produces
    TYPE_DETECTION }o--|| DECISION_MAP : selects
    DECISION_MAP ||--|{ SLOT : defines_12_to_15
    SLOT ||--o{ QUOTE : stores_for_confirmed_unclear
    SESSION ||--|| BRIEF : renders
    SESSION ||--|| CHECKLIST : renders
    SESSION ||--|| QUESTION_LIST : renders
```

### 7.4 Sequence Diagram — most critical flow (paste → brief)

```mermaid
sequenceDiagram
    actor U as User
    participant W as Vue App (Pinia)
    participant C as Classifier
    participant M as Matcher + Map
    participant S as Scorer
    U->>W: Paste request, click Analyze
    W->>W: Validate (empty? > 10k chars?)
    W->>C: classify(text)
    C-->>W: type + margin
    alt margin low (top-2 close)
        W->>U: Show top-2 types, ask to choose
        U->>W: Chooses type
    end
    W->>M: match(text, decisionMap[type])
    M-->>W: slots[] {status, quote, priority}
    W->>S: score(slots)
    S-->>W: readiness % + open blockers
    W-->>U: Three-panel: highlights | map grid | brief + questions
    Note over W,U: Failure branches: empty input -> inline error; oversized input -> truncate warning; unknown type -> generic fallback map
```

### 7.5 Deployment Topology (mandatory)

```mermaid
flowchart TB
    subgraph Production[Production - free tier]
        CF[Cloudflare Pages CDN] --- BUILD[Static build dist/]
        BUILD --- MON[Host analytics + Lighthouse CI]
    end
    subgraph CI[CI-CD - GitHub Actions]
        GH[GitHub repo] --> LINT[Lint + typecheck] --> UT[Unit tests] --> BLD[Build] --> DEP[Deploy to Pages]
    end
    DEP --> CF
```

Rollback = redeploy previous git tag. Monitoring = host analytics + CI Lighthouse; no paid observability needed.

## 8. Project Workflow Diagram

```mermaid
flowchart TD
    I[Idea: BriefReady BriefMap] --> PS[Problem statement + solution canvas]
    PS --> SD[System design diagrams 0A]
    SD --> RM[This 30-day roadmap]
    RM --> LOOP{Per work day}
    LOOP --> B[Build the day's scope]
    B --> T[Test against acceptance criteria]
    T -->|pass| CK[Checkpoint: commit + update roadmap]
    T -->|fail| B
    CK --> LOOP
    LOOP -->|scope complete| PROD[Production readiness checklist]
    PROD --> LA[Launch Day 30]
    LA --> OP[Operate: monitor, feedback, bug triage]
    OP --> FB[User feedback]
    FB -->|new problems| PS
```

Phase transition rule: a phase is complete when its **checkpoint** passes (build + tests + core flow + no console errors). Returning to an earlier phase is forced when a decision-map defect is found in testing (map data is data, but schema changes ripple into matcher + UI). Solo developer runs steps sequentially; this team of 4 parallelizes engine/UI/test tracks per the day notes below.

## 9. Recommended Technology Stack

| Layer | Technology | Version/Target | Why | Free? |
|---|---|---|---|---|
| Language | TypeScript | 5.x current stable | Type safety for matcher/scorer logic | Yes |
| Frontend | Vue 3 + Vite | Vue 3.x, Vite 5+/6+ | As per PDF Section 7 — Composition API, fast dev server | Yes |
| State | Pinia | 2.x | Official Vue store; small app, clean modules | Yes |
| Styling | Tailwind CSS | 3.x/4.x | As per PDF; utility-first, fast panel layout | Yes |
| Schemas | JSON decision maps | bundled | Adding a type = new JSON file, no code change | Yes |
| Matching | TypeScript pattern matcher | custom | Deterministic, citeable, testable — no AI hallucination | Yes |
| Testing | Vitest + Vue Test Utils | current | Fast, Vite-native unit tests | Yes |
| E2E | Playwright | current | Critical-flow smoke tests | Yes |
| Lint/format | ESLint + Prettier | current | Consistency, CI gates | Yes |
| Clipboard/export | Clipboard API + Blob download + print CSS | browser native | No dependency needed | Yes |
| Hosting | Cloudflare Pages (alt: Netlify/Vercel/GitHub Pages) | free tier | Static site, free SSL, previews | Yes — free tier |
| CI/CD | GitHub Actions | free tier | Lint → typecheck → test → build → deploy | Yes — free for public repos |
| AI (optional, V2 only) | Gemini / Groq / OpenRouter | free tiers | Opt-in AI type detection | Yes — free keys, see env.example |

## 10. Why This Stack

- **Vue 3 + Pinia + Vite** is locked by the PDF's own architecture (Section 7); switching would violate technology-consistency rule 38.
- **Tailwind** chosen over Bootstrap per PDF; only one styling system is used (rule 38).
- **Pure TypeScript matcher over LLM extraction**: the product's core promise is "never present an assumption as a fact" — every Confirmed slot must carry an exact quote. An LLM cannot guarantee citations as deterministically as pattern matching, adds latency, cost and a privacy risk (text leaving the browser). This is also why **no API key is needed for MVP**.
- **JSON decision maps** make the app extensible: a new project type is a new data file (PDF Section 7: "app can grow without code changes").
- **Static hosting free tier**: zero monthly cost at MVP scale; no vendor lock-in because the build is portable across Pages/Netlify/Vercel/GH-Pages.

## 11. Free Cloud / Database Plan + API Key Possibility

**Database: NONE.** There is no backend and no database (PDF Section 7: "Static site; no backend", Section 8: "Text stays in the browser"). Persistence = browser `localStorage` only. So no Supabase/Neon/Atlas needed — nothing to migrate, nothing to back up, no DB free-tier risk.

### API key requirements — "key ya API key possible hai?" — haan, possible hai, aur yahan poori clarity:

| # | Key | Needed for MVP? | Possible? | Free link (primary) | Alternative (free) | Why / speed impact |
|---|---|---|---|---|---|---|
| 1 | No key at all | **YES — MVP runs with ZERO keys** | — | — | — | Rule-based classifier + matcher run locally: result in **< 1 second, offline-capable, 100% private**. Fastest possible option, no cost, no quota, no rate limit. |
| 2 | `VITE_GEMINI_API_KEY` (Google AI Studio) | No — V2 opt-in AI type detection only | **Yes** | https://aistudio.google.com/apikey | https://console.cloud.google.com (enable Generative Language API) | Free tier confirmed (~250 requests/day on Gemini Flash class models; no credit card for AI Studio key). Adds smart type detection for messy/mixed-language requests. **Slower than rules** (network round-trip ~300–900 ms) — used only as a fallback when keyword margin is low. |
| 3 | `VITE_GROQ_API_KEY` (Groq) | No — V2 alternative provider | **Yes** | https://console.groq.com/keys | — | Free plan confirmed (llama-3.1-8b-instant ≈ 14,400 requests/day, no credit card). Groq runs on LPU hardware (~500+ tokens/sec) — **the fastest free inference available**, best choice if AI fallback is added. |
| 4 | `VITE_OPENROUTER_API_KEY` (OpenRouter) | No — V2 multi-model option | **Yes** | https://openrouter.ai/keys | — | `:free` models confirmed free (~50 requests/day; ~1,000/day after a one-time small credit). One key = many models; useful for comparing AI type-detection quality. |
| 5 | Hosting keys/tokens (Cloudflare Pages / Netlify / Vercel) | Only inside CI | **Yes** | https://dash.cloudflare.com → Pages (token: https://dash.cloudflare.com/profile/api-tokens) | https://vercel.com/account/tokens , https://app.netlify.com/user/applications | Deploy token lives in GitHub Secrets, never in code. Deploy takes ~30–60 s; does not affect app speed. |

**"Possible hai to fast hoga — aur kyun?"** — Fast isliye hoga kyunki:
1. **MVP me koi network call hi nahi hai** — classifier, matcher aur scorer sab pure TypeScript hain. Latency = O(len(text)) milliseconds. Yehi design PDF ka safeguard bhi hai (privacy), to speed aur privacy dono free me milte hain.
2. Agar V2 me AI fallback add hota hai, to **key hone par** wo fallback chal payega (key na ho to app silently rules-only mode me rahega — feature kabhi block nahi hoga). Groq free tier ~14,400 req/day + LPU speed isko practical banata hai.
3. Score/quotes UI ko kisi API ka wait nahi karna padta, isliye paste-to-brief flow me kisi bhi device par jank nahi aati.

Full `.env.example` file with every variable, free link and alternative link: see **`BriefReady_env.example`** (delivered alongside this roadmap).

## 12. System Architecture

Client-only SPA (diagram 7.1). Pipeline: `Paste → Validate → Classify → (tie? user chooses) → Load map → Match slots → Score → Render three panels → Export`. All modules pure and unit-testable; UI reads only from the Pinia store; no side effects except localStorage.

## 13. Repository / File Structure

```text
briefmap/
├── public/
│   └── favicon.svg
├── src/
│   ├── main.ts                      # app bootstrap
│   ├── App.vue                      # shell
│   ├── assets/styles/tailwind.css   # Tailwind entry + print utilities
│   ├── stores/
│   │   ├── session.ts               # Pinia: pasted text, type choice, pipeline state
│   │   └── brief.ts                 # Pinia: brief field edits, checklist, persistence
│   ├── engine/
│   │   ├── classifier.ts            # weighted-keyword type detection + margin
│   │   ├── matcher.ts               # slot matching: patterns, vague triggers, quotes
│   │   ├── scorer.ts                # weighted readiness score + open blockers
│   │   └── questions.ts             # question templates, Blocker-first sort
│   ├── data/
│   │   ├── schema.ts                # TS types for DecisionMap / Slot / Status
│   │   ├── types/website.json       # 12–15 slots, priorities, patterns
│   │   ├── types/mobile-app.json
│   │   ├── types/logo-branding.json
│   │   ├── types/video.json
│   │   ├── types/automation-data.json
│   │   └── types/generic.json       # fallback map
│   ├── components/
│   │   ├── TopBar.vue               # detected type chip (changeable) + readiness score
│   │   ├── PasteBox.vue             # input + analyze + validation errors
│   │   ├── OriginalRequest.vue      # text with amber/green highlights
│   │   ├── MapGrid.vue              # slots grouped by status, click → highlight
│   │   ├── SlotCard.vue             # one slot: status badge, quote, priority
│   │   ├── BriefPanel.vue           # editable brief (confirmed only / To be confirmed)
│   │   ├── ChecklistPanel.vue       # deliverables checklist
│   │   ├── QuestionsPanel.vue       # ranked questions + Copy button
│   │   ├── TypeChooserModal.vue     # top-2 tie-break dialog
│   │   └── ExportBar.vue            # Copy all / Markdown / Print
│   ├── utils/
│   │   ├── clipboard.ts             # Clipboard API with fallback
│   │   ├── markdown.ts              # brief + checklist → Markdown export
│   │   └── storage.ts               # localStorage save/clear
│   └── router/index.ts              # single route (SPA)
├── tests/
│   ├── fixtures/                    # ~30 sample requests across 5 types
│   ├── classifier.spec.ts
│   ├── matcher.spec.ts
│   ├── scorer.spec.ts
│   ├── quote-invariant.spec.ts      # every Confirmed slot has a quote
│   └── e2e/critical-flows.spec.ts   # Playwright
├── .env.example                     # env requirements (optional keys only)
├── .github/workflows/ci.yml
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── README.md
└── docs/
    ├── decision-map-authoring.md    # how to add a new type JSON
    └── demo-script.md               # PDF worked example as demo data
```

## 14. Phase Overview

| Phase | Days | Title | Output capability |
|---|---|---|---|
| 0 | 1–3 | Discovery & Planning | Problem locked, decision-map schema designed, wireframes approved |
| 1 | 4–6 | Architecture & Foundation | Repo, tooling, CI green, domain types, app shell |
| 2 | 7–12 | Core Engine (maps + classifier + matcher + scorer) | Full pipeline works on real requests via dev preview |
| 3 | 13–21 | UI / Three-panel Product | Complete user-facing product with export/print |
| 4 | 22–26 | Testing & Hardening | 30-request suite green, E2E green, a11y + perf pass |
| 5 | 27–28 | Docs & Compliance | README, demo script, privacy/disclosure done |
| 6 | 29–30 | Deploy & Launch | Production URL live, smoke-tested, demo-ready |

## 15. Total Timeline

**Estimated total duration: 30 days** (team of 4, ~5–6 h/day each ≈ 600–720 person-hours).

Driving factors: 6 JSON decision maps with pattern authoring (the real effort), citation/highlight linkage, edit + export surface, and a 30-request evaluation suite mandated by the PDF. Static no-backend architecture removes all backend/DB/auth days — that is why the full feature set still fits 30 days.

## 16. Detailed Day-by-Day Roadmap

### DAY 1 — Problem Lock, Scope & Traceability

**Phase:** 0 — Discovery & Planning
**Goal:** Freeze problem statement, scope, personas and the Problem → Feature traceability table.
**Why this day exists:** The roadmap never starts with technology; every later slot/pattern decision traces back to this table.

- Frontend: NOT REQUIRED
- Backend: NOT REQUIRED
- Database: NOT REQUIRED
- AI/ML: NOT REQUIRED
- DevOps/Cloud: NOT REQUIRED
- Testing: NOT REQUIRED

**Implementation Tasks:**
1. Finalize Problem Statement Canvas (Section 1.1) and root-cause chain; mark assumptions.
2. Write the Problem → Solution → Feature traceability table (Section 1.5) — every roadmap feature must trace here.
3. Confirm the 5 launch types + generic fallback; list ~12–15 candidate slots per type on a whiteboard.
4. Sign off "no silent assumptions" safeguards as acceptance gates for all later days.

**Files / Folders:** CREATE: `docs/traceability.md`, `docs/problem-canvas.md`

**Expected Output:** Signed-off scope doc.
**Acceptance Criteria:** Every required capability from the PDF appears as a traceability row.
**Definition of Done:** Doc committed; all 4 members reviewed.
**Dependencies:** none. **Blocks:** Days 2, 3.
**Estimated effort:** 4–5 h each. **Risk/Notes:** Scope creep — park V2 ideas in a parking-lot file, don't debate them now.

---

### DAY 2 — Decision-Map Schema Design + Website Map Draft

**Phase:** 0
**Goal:** Design the JSON decision-map schema and draft the website map.
**Why:** The map is the product's brain; schema errors on Day 2 would ripple into matcher + UI later.

- Frontend: NOT REQUIRED | Backend: NOT REQUIRED | Database: NOT REQUIRED | AI/ML: NOT REQUIRED | DevOps: NOT REQUIRED | Testing: REQUIRED (schema review only)

**Implementation Tasks:**
1. Define JSON schema per slot: `id, label, priority (Blocker|Important|Nice), detection_patterns[], vague_triggers[], question_template, brief_field`.
2. Draft `types/website.json`: purpose, page list, features, content owner, style references, deadline, domain & hosting, approval, maintenance, form routing, budget, definition of done, + others to reach 12–15 slots.
3. Write vague-word trigger lists per slot ("modern", "quickly", "nice", "professional", relative dates).
4. Peer-review schema against PDF worked example (bakery request) — hand-map every row of Section 6 table.

**Files:** CREATE: `src/data/schema.ts` (types only), `src/data/types/website.json` (draft), `docs/decision-map-authoring.md`

**Expected Output:** Schema + website map draft that reproduces the PDF bakery example statuses by hand.
**Acceptance Criteria:** Hand-tracing the bakery request produces exactly the PDF's Confirmed/Unclear/Missing rows.
**Definition of Done:** Schema reviewed by 2 members; JSON validates against schema.
**Dependencies:** Day 1. **Blocks:** Days 8–11.
**Estimated effort:** 5–6 h. **Risk/Notes:** Over-broad regexes cause false Confirmed — prefer conservative patterns + vague triggers.

---

### DAY 3 — Readiness Score Spec + Wireframes + Sign-off

**Phase:** 0
**Goal:** Specify the scorer math and approve three-panel wireframes.
**Why:** Score formula and panel behaviour are contracts between engine and UI tracks.

- Frontend: NOT REQUIRED (wireframes only) | Backend: NOT REQUIRED | Database: NOT REQUIRED | DevOps: NOT REQUIRED | Testing: NOT REQUIRED

**Implementation Tasks:**
1. Spec scorer: `score = (Σ confirmed weight) / (Σ all weights) × 100%` with Blocker=3, Important=2, Nice=1; empty request = 0%; score always accompanied by open-Blocker list and "guide, not quality judgement" label.
2. Wireframe three-panel layout (desktop + mobile): original request | map grid | brief; top bar with type chip + score.
3. Specify highlight colour semantics (green = confirmed, amber = unclear) and click-slot → scroll/highlight-quote interaction.
4. MoSCoW/RICE sign-off (Section 6) and checkpoint rules.

**Files:** CREATE: `docs/scorer-spec.md`, `docs/wireframes.md`

**Expected Output:** Approved wireframes + scorer spec.
**Acceptance Criteria:** Score math handles: empty input, all-confirmed, all-missing, mixed.
**Definition of Done:** Team vote passed.
**Dependencies:** Day 1. **Blocks:** Days 12, 13.
**Estimated effort:** 4–5 h. **Risk/Notes:** Keep score display honest — always show blocker count beside the %.

---

### DAY 4 — Repository, Toolchain & Coding Standards

**Phase:** 1 — Architecture & Foundation
**Goal:** Runnable Vue 3 + Vite + TS + Pinia + Tailwind skeleton with lint/format/typecheck.
**Why:** Every later day builds on a green toolchain.

- Frontend: REQUIRED (skeleton) | Backend: NOT REQUIRED | Database: NOT REQUIRED | DevOps: REQUIRED | Testing: NOT REQUIRED

**Implementation Tasks:**
1. `npm create vite` (vue-ts), add Pinia, Tailwind, ESLint + Prettier + `vue-tsc`.
2. Configure Tailwind with design tokens (green/amber/red status colours, spacing scale).
3. Create folder skeleton per Section 13; `App.vue` shell renders empty panels.
4. Add `.env.example` (delivered file content) and `.gitignore` (never commit `.env.local`).

**Files:** CREATE: full skeleton per Section 13. UPDATE: `package.json`, `vite.config.ts`.

**Expected Output:** `npm run dev` serves the shell; `npm run lint` + `npm run typecheck` pass.
**Acceptance Criteria:** Empty shell renders three labelled panels; lint clean.
**Definition of Done:** Pushed to GitHub; CI skeleton triggers.
**Dependencies:** Day 1. **Blocks:** Days 5–21.
**Estimated effort:** 5–6 h. **Risk/Notes:** Pin Tailwind/Vite versions to avoid surprise majors mid-project.

---

### DAY 5 — CI Pipeline & Testing Setup

**Phase:** 1
**Goal:** GitHub Actions: lint → typecheck → unit tests → build; Vitest + Playwright installed.
**Why:** CI gate table (Section 21) is enforced from Day 5, not bolted on at the end.

- Frontend: NOT REQUIRED | Backend: NOT REQUIRED | DevOps: REQUIRED | Testing: REQUIRED (setup)

**Implementation Tasks:**
1. `.github/workflows/ci.yml`: install → lint → typecheck → vitest → build → (artifact).
2. Install Vitest + Vue Test Utils; write one smoke test (App mounts).
3. Install Playwright config (chromium only for CI speed); one placeholder E2E.
4. Add preview deploy on PRs (Cloudflare Pages preview) — wire but verify in Day 29.

**Files:** CREATE: `.github/workflows/ci.yml`, `tests/*` scaffolds, `playwright.config.ts`. UPDATE: `package.json` scripts.

**Expected Output:** Green CI badge on first PR.
**Acceptance Criteria:** Failing test blocks merge (verify by pushing one intentional failure).
**Definition of Done:** CI green + branch protection on `main`.
**Dependencies:** Day 4. **Blocks:** all later days.
**Estimated effort:** 4–6 h. **Risk/Notes:** Playwright browsers in CI need caching — cache `~/.cache/ms-playwright`.

---

### DAY 6 — Domain Types + App State + Router

**Phase:** 1
**Goal:** Pinia stores + shared TS types for the whole pipeline.
**Why:** Engine and UI tracks code against these contracts from Day 7 onward.

- Frontend: REQUIRED | Backend: NOT REQUIRED | Database: NOT REQUIRED | Testing: PARTIAL (type-level)

**Implementation Tasks:**
1. `src/data/schema.ts` final types: `ProjectType, DecisionMap, Slot, SlotStatus, Quote, Priority`.
2. `stores/session.ts`: pasted text, detected type, user type override, pipeline state machine (idle → validated → classified → matched → scored).
3. `stores/brief.ts`: brief field values (editable), checklist items, persistence hooks to `utils/storage.ts`.
4. `utils/storage.ts`: localStorage save/load/clear with one-click "Clear my text" control spec.

**Files:** CREATE: `src/data/schema.ts`, `src/stores/session.ts`, `src/stores/brief.ts`, `src/utils/storage.ts`, `src/router/index.ts`. UPDATE: `App.vue`.

**Expected Output:** Stores compile; empty pipeline state machine transitions work in dev tools.
**Acceptance Criteria:** `vue-tsc` strict passes; reload restores nothing when storage empty (no crash).
**Definition of Done:** Types documented in `docs/decision-map-authoring.md`.
**Dependencies:** Days 2, 4. **Blocks:** Days 7–21.
**Estimated effort:** 5–6 h. **Risk/Notes:** Keep store fields serializable (localStorage contract).

---

### DAY 7 — Project-Type Classifier (weighted keywords + margin + tie UI contract)

**Phase:** 2 — Core Engine
**Goal:** Working classifier with keyword weights, margin calculation and low-margin top-2 output.
**Why:** PDF Section 3.1 — type is voted by keywords; low margin must surface top-2 to the user, never hide.

- Frontend: NOT REQUIRED (engine only) | Backend: NOT REQUIRED | Database: NOT REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. `engine/classifier.ts`: weighted keyword tables per type; score = Σ weight × occurrences (cap per keyword); normalize.
2. Margin rule: `top1 - top2 < threshold` → return `needsUserChoice` with top-2 types.
3. Keyword tables for 5 types + generic (website/mobile app/logo & branding/video/automation-data).
4. Unit tests: bakery example → website; "delivery app" → mobile; "logo with brand colours" → branding; mixed request → needsUserChoice.

**Files:** CREATE: `src/engine/classifier.ts`, `tests/classifier.spec.ts`, `tests/fixtures/` (start). UPDATE: `stores/session.ts`.

**Expected Output:** `classify(text)` returns `{type, margin, needsUserChoice, top2}`.
**Acceptance Criteria:** Deterministic: same input → same output; unknown text → `generic` + needsUserChoice.
**Definition of Done:** ≥ 15 classifier unit tests green in CI.
**Dependencies:** Day 6. **Blocks:** Days 8, 13.
**Estimated effort:** 5–6 h. **Risk/Notes:** Keyword lists live in a data file (`data/keywords.json`), not hardcoded — so tuning needs no code change.

---

### DAY 8 — Website Decision Map (full, 12–15 slots)

**Phase:** 2
**Goal:** Production-quality `website.json` map.
**Why:** Website is the demo type (PDF worked example) and the most-used type.

- Frontend: NOT REQUIRED | Backend: NOT REQUIRED | Testing: REQUIRED (map unit tests)

**Implementation Tasks:**
1. Finalize all website slots with priorities: purpose (B), page list (B), features (B), deadline (B), definition of done/approval (B), content owner (I), style references (I), domain & hosting (I), form routing (I), budget (I), maintenance (N), analytics (N), others.
2. Write detection patterns (phrase + regex) per slot; store quote spans, not just booleans.
3. Vague triggers: "modern", "clean", "quickly", "ASAP", "simple", relative dates ("before Diwali").
4. Map validation test: JSON conforms to schema; every Blocker slot has a question template.

**Files:** UPDATE: `src/data/types/website.json` (final). CREATE: `tests/maps/website.spec.ts`.

**Expected Output:** Map passes schema validation + bakery example hand-check.
**Acceptance Criteria:** Every slot has ≥ 2 patterns + ≥ 1 vague trigger where meaningful + a client question.
**Definition of Done:** Reviewed by leader; committed with test.
**Dependencies:** Days 2, 7. **Blocks:** Day 11.
**Estimated effort:** 5–6 h (pattern authoring is the effort). **Risk/Notes:** Too many patterns → false positives; log matched spans during dev.

---

### DAY 9 — Mobile App + Logo & Branding Maps

**Phase:** 2
**Goal:** Two more production maps.
**Why:** Coverage breadth is a PDF requirement (5 types) and feeds the 30-request test suite.

- Frontend: NOT REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. `mobile-app.json`: purpose, platforms (iOS/Android/both), screens, features, backend/API needs, store accounts, deadline, content owner, design references, approval, budget, maintenance, push notifications.
2. `logo-branding.json`: deliverables (logo/colours/fonts/guidelines), usage contexts, file formats, revisions count, references, deadline, approval, budget, ownership/licence.
3. Store-account and licence slots are where beginners get burned — mark Blockers accordingly.
4. Per-map validation tests (schema + question templates present).

**Files:** CREATE: `src/data/types/mobile-app.json`, `src/data/types/logo-branding.json`, `tests/maps/mobile-app.spec.ts`, `tests/maps/logo-branding.spec.ts`.

**Expected Output:** 2 maps passing validation.
**Acceptance Criteria:** Hand-trace 2 sample requests per map (fixtures added).
**Definition of Done:** CI green.
**Dependencies:** Day 8 (schema proven). **Blocks:** Day 11.
**Estimated effort:** 6–7 h (parallelizable: 2 members take 1 map each). **Risk/Notes:** Different vocab per domain — collect 10 real-sounding sample requests per type first.

---

### DAY 10 — Video + Automation/Data Maps + Generic Fallback

**Phase:** 2
**Goal:** Remaining 2 maps + `generic.json` fallback.
**Why:** PDF: "unusual project types fall back to a generic map" — fallback must exist, not be a stub.

- Frontend: NOT REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. `video.json`: deliverable type (promo/tutorial/reel), duration, aspect ratio/platform, script source, footage source, voiceover, subtitles, revisions, deadline, approval, budget.
2. `automation-data.json`: trigger, input source, output format, tools allowed (n8n/Zapier/sheets), data volume, credentials owner, error handling, deadline, approval, budget.
3. `generic.json`: universal slots (deliverable, purpose, deadline, budget, approval, content owner, definition of done, references) — used when type is Other.
4. Validation tests for all three; explicit test that unknown type routes to generic.

**Files:** CREATE: `video.json`, `automation-data.json`, `generic.json`, `tests/maps/*.spec.ts` (3 files).

**Expected Output:** 6 maps total (5 types + generic), all validated.
**Acceptance Criteria:** Non-website request (PDF test plan) classifies and matches correctly.
**Definition of Done:** CI green; map count = 6 in a barrel file.
**Dependencies:** Day 9. **Blocks:** Day 11.
**Estimated effort:** 6–7 h (parallelizable: 2 members × 1.5 maps). **Risk/Notes:** Fallback must still produce a usable brief — don't make it trivial.

---

### DAY 11 — Slot Matcher Engine (patterns, vague triggers, quotes)

**Phase:** 2
**Goal:** The matching heart: text + map → slots with statuses + stored quotes.
**Why:** PDF Section 3.3 — Confirmed only when a concrete value is quoted; Unclear keeps the vague phrase as quote.

- Frontend: NOT REQUIRED | Backend: NOT REQUIRED | Testing: REQUIRED (heavily)

**Implementation Tasks:**
1. `engine/matcher.ts`: for each slot, run patterns in priority order; first concrete match → `Confirmed` with `{quote, start, end}`; vague trigger hit (and no concrete) → `Unclear` with quote; none → `Missing`.
2. Quote extraction must be the **exact substring** of the original request (character offsets stored for highlight linking).
3. Slot groups for deliverables / features / constraints / dates / responsibilities (PDF capability #2).
4. Edge cases: same phrase satisfying two slots (allowed — quotes are per slot), multiple matches (store first + count), case-insensitivity, punctuation.

**Files:** CREATE: `src/engine/matcher.ts`, `tests/matcher.spec.ts`, `tests/quote-invariant.spec.ts`.

**Expected Output:** `match(text, map) → MatchedSlot[]` with offsets.
**Acceptance Criteria:** Invariant test: **every Confirmed/Unclear slot has a non-empty quote that is a real substring of the input** (PDF test plan requirement).
**Definition of Done:** ≥ 25 matcher tests green.
**Dependencies:** Days 8–10, 6. **Blocks:** Day 12, 14.
**Estimated effort:** 6–8 h. **Risk/Notes:** Offsets must be computed on normalized whitespace mapping — decide & document now.

---

### DAY 12 — Readiness Scorer + Question Generator (engine complete)

**Phase:** 2
**Goal:** Scorer + ranked questions; engine phase complete.
**Why:** Completes the pipeline math; enables checkpoint before UI.

- Frontend: NOT REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. `engine/scorer.ts`: weights B=3/I=2/N=1 over **all** slots; percentage + ordered open-Blocker list; label string "Readiness: X% — N Blockers open".
2. `engine/questions.ts`: per-slot `question_template` filled with slot label; sort Blocker → Important → Nice; stable ordering for tests.
3. Score tests: empty request = 0%; all-confirmed = 100%; bakery example matches hand-calculated value.
4. **CHECKPOINT 1** (Section 30 checklist): engine pipeline demo — paste bakery request in a scratch page → correct type, statuses, quotes, score, questions.

**Files:** CREATE: `src/engine/scorer.ts`, `src/engine/questions.ts`, `tests/scorer.spec.ts`. UPDATE: `tests/fixtures/` (lock ~30 requests).

**Expected Output:** Full engine: text → {type, slots, score, questions}.
**Acceptance Criteria:** Checkpoint 1 passes (build, typecheck, engine tests, demo flow).
**Definition of Done:** Engine API frozen (UI depends on it); fixtures locked at 30.
**Dependencies:** Day 11. **Blocks:** Days 13–18.
**Estimated effort:** 5–6 h. **Risk/Notes:** Freeze the engine API today; later changes need team sign-off.

---

### DAY 13 — CHECKPOINT + Three-Panel Layout Shell + Top Bar

**Phase:** 3 — UI / Product
**Goal:** Responsive three-panel layout + top bar (type chip + readiness).
**Why:** PDF Section 5 UI is a three-panel layout; shell must exist before panel work parallelizes.

- Frontend: REQUIRED | Backend: NOT REQUIRED | Database: NOT REQUIRED | Testing: PARTIAL (component mount tests)

**Implementation Tasks:**
1. `App.vue` grid: on desktop 3 columns (request | map | brief); on mobile stacked with tab switcher.
2. `TopBar.vue`: detected-type chip (dropdown to change — never silently assumed, PDF safeguard #1), readiness %, open-Blocker count, "Clear session" button.
3. Wire `stores/session.ts` to shell; empty state before paste (illustrative placeholder, no fake data).
4. Component mount tests + visual smoke via Playwright.

**Files:** CREATE: `src/components/TopBar.vue`, layout slots in `App.vue`. UPDATE: `tailwind.config.js` (panel tokens).

**Expected Output:** Shell visible at 3 breakpoints.
**Acceptance Criteria:** Type chip is changeable pre- and post-analysis; empty state has no console errors.
**Definition of Done:** Mount tests green; layout reviewed on mobile width.
**Dependencies:** Day 12. **Blocks:** Days 14–17.
**Estimated effort:** 5–6 h. **Risk/Notes:** Decide panel scroll behaviour now (independent scroll per panel).

---

### DAY 14 — Paste Box + Original Request Highlights

**Phase:** 3
**Goal:** Input flow + highlighted original text (green/amber) with offset accuracy.
**Why:** PDF Figure 1 — highlights in the original text link to matching items.

- Frontend: REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. `PasteBox.vue`: textarea + Analyze button + validation (empty → inline error; > 10k chars → truncate warning).
2. `OriginalRequest.vue`: render text with `<mark>` spans using stored offsets — green for Confirmed quotes, amber for Unclear.
3. Performance: build spans from sorted offset ranges; no per-character re-render.
4. Interaction contract: exposing `focusQuote(slotId)` to store so MapGrid clicks can highlight here (Day 15).

**Files:** CREATE: `src/components/PasteBox.vue`, `src/components/OriginalRequest.vue`. UPDATE: `stores/session.ts` (highlight focus state).

**Expected Output:** Bakery request shows green marks on "a menu page", "a contact form", "I will send the photos and text"; amber on "modern", "quickly", "Launch before Diwali".
**Acceptance Criteria:** Highlight offsets exactly match stored quotes (automated test on 5 fixtures).
**Definition of Done:** Component tests green.
**Dependencies:** Days 11, 13. **Blocks:** Day 15.
**Estimated effort:** 5–6 h. **Risk/Notes:** Overlapping quotes — split ranges deterministically, document rule.

---

### DAY 15 — Decision Map Grid (status groups, click → highlight)

**Phase:** 3
**Goal:** The middle panel: slots grouped Confirmed / Unclear / Missing.
**Why:** PDF Section 5 — "decision-map grid groups slots by status; clicking a slot highlights its quote."

- Frontend: REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. `MapGrid.vue`: three status sections; each `SlotCard` shows label, priority badge (Blocker/Important/Nice), status, quote excerpt.
2. Click slot → `focusQuote(slotId)` → left panel scrolls to and pulses the quote; active slot gets ring.
3. Show question preview per slot (from question_template) on card footer.
4. Keyboard accessible: cards are buttons; focus moves predictably.

**Files:** CREATE: `src/components/MapGrid.vue`, `src/components/SlotCard.vue`.

**Expected Output:** Grid mirrors PDF Figure 1 exactly (CONFIRMED ×3, UNCLEAR ×3, MISSING ×5 for bakery).
**Acceptance Criteria:** Click-to-highlight works with keyboard only; group counts correct.
**Definition of Done:** Component + interaction tests green.
**Dependencies:** Days 14. **Blocks:** Day 16.
**Estimated effort:** 5–6 h. **Risk/Notes:** Long quotes truncated with ellipsis + tooltip; full quote visible in left panel.

---

### DAY 16 — Editable Brief Panel (confirmed only / "To be confirmed")

**Phase:** 3
**Goal:** Right panel brief generation + editing.
**Why:** PDF capability #5 — "Editable brief and checklist from confirmed details only; unsettled slots print To be confirmed."

- Frontend: REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. `BriefPanel.vue`: fields follow the map's `brief_field` order (Deliverable, Pages, Features, Content, Style, Deadline, …).
2. Rule engine in `stores/brief.ts`: field value = confirmed quote-based value; Unclear/Missing → literal "To be confirmed" (PDF worked example output table).
3. Every field editable (input/textarea); edits flagged visually (small "edited" dot) and never overwritten by re-analysis without confirm dialog.
4. Validation: brief can't be copied/exported while empty.

**Files:** CREATE: `src/components/BriefPanel.vue`. UPDATE: `stores/brief.ts`.

**Expected Output:** Bakery brief matches the PDF table field-by-field.
**Acceptance Criteria:** No field ever shows an assumed value; all unset fields literally read "To be confirmed".
**Definition of Done:** Field-level tests green.
**Dependencies:** Day 15. **Blocks:** Days 18, 19.
**Estimated effort:** 5–6 h. **Risk/Notes:** Re-analyze editing conflict — confirm dialog copy must be explicit.

---

### DAY 17 — Ranked Client Questions + Copy Button

**Phase:** 3
**Goal:** Question list sorted Blocker-first with one-click copy.
**Why:** PDF capability #6 — "Short prioritised client questions; Copy button."

- Frontend: REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. `QuestionsPanel.vue`: numbered list from `engine/questions.ts` output (already Blocker-sorted); hide questions for Confirmed slots.
2. Copy button: copies the full numbered list via `utils/clipboard.ts` (Clipboard API + `execCommand` fallback); "Copied" toast.
3. Per-question copy icon (freelancers often send one question at a time).
4. Update mechanism: questions regenerate when slots change (type change / re-analyze).

**Files:** CREATE: `src/components/QuestionsPanel.vue`, `src/utils/clipboard.ts`.

**Expected Output:** Bakery request produces the PDF's 7 questions, in Blocker-first order.
**Acceptance Criteria:** Clipboard contains exactly the rendered text (test with fixture).
**Definition of Done:** Interaction tests green; clipboard works in Firefox/Safari via fallback.
**Dependencies:** Days 12, 16. **Blocks:** Day 19.
**Estimated effort:** 4–5 h. **Risk/Notes:** Clipboard API needs secure context — localhost + HTTPS deploy both qualify; fallback still required.

---

### DAY 18 — Deliverables Checklist + Markdown Export + Print Stylesheet

**Phase:** 3
**Goal:** Checklist panel + all export paths.
**Why:** PDF capabilities — checklist from confirmed details; Markdown export; print stylesheet (Section 7 output layer).

- Frontend: REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. `ChecklistPanel.vue`: checklist rows derived from Confirmed deliverables/features + open Blockers as "to decide" items; check/uncheck persisted.
2. `utils/markdown.ts`: export brief + checklist + questions as a clean Markdown file (Blob download) — includes the readiness summary line.
3. Print stylesheet: three-panel collapses to a clean single-column document; status colours become labels (so B/W print works); `@media print` tokens.
4. `ExportBar.vue`: Copy all / Markdown / Print buttons.

**Files:** CREATE: `src/components/ChecklistPanel.vue`, `src/components/ExportBar.vue`, `src/utils/markdown.ts`. UPDATE: `assets/styles/tailwind.css` (print layer).

**Expected Output:** Markdown file opens cleanly in any editor; print preview shows a tidy client-ready brief.
**Acceptance Criteria:** Exported Markdown matches on-screen content 1:1; no colour-only info in print.
**Definition of Done:** Snapshot tests for markdown output.
**Dependencies:** Day 16. **Blocks:** Day 19.
**Estimated effort:** 5–6 h. **Risk/Notes:** Print: hide app chrome (buttons, scrollbars) explicitly.

---

### DAY 19 — Clipboard Everywhere + localStorage Session Persistence

**Phase:** 3
**Goal:** Copy buttons on every panel + full session persistence + clear control.
**Why:** PDF output layer (Clipboard API) and privacy-safe persistence (no server storage).

- Frontend: REQUIRED | Backend: NOT REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. Copy buttons: original text, individual slots, whole map summary, brief, checklist, questions.
2. `utils/storage.ts` wiring: auto-save session (text, type, edits, checklist) debounced 500 ms; restore on load with "Restore last session?" banner.
3. "Clear my text" one-click wipe (privacy control, PDF Section 8) — clears localStorage + store.
4. Storage quota guard: wrap setItem in try/catch; on failure show non-blocking warning.

**Files:** UPDATE: `src/utils/storage.ts`, `stores/*`, all panel components. CREATE: `src/components/RestoreBanner.vue`.

**Expected Output:** Refresh mid-session → state restored; Clear → verifiably empty.
**Acceptance Criteria:** No PII in storage beyond what user pasted (no analytics of text — test by inspecting storage keys).
**Definition of Done:** E2E: paste → reload → restore → clear cycle passes.
**Dependencies:** Days 16–18. **Blocks:** Day 20.
**Estimated effort:** 4–5 h. **Risk/Notes:** Version the storage key (`briefmap:v1:`) so future schema changes can migrate safely.

---

### DAY 20 — Edge States + Type Chooser Modal + Re-analyze Flow

**Phase:** 3
**Goal:** All failure/edge UX the PDF safeguards demand.
**Why:** Production ≠ demo (rule 40): invalid input, tie-breaks, unknown types must all behave.

- Frontend: REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. `TypeChooserModal.vue`: when `needsUserChoice` — show top-2 types with reasons (matched keywords listed); user picks; choice displayed in TopBar and changeable (PDF safeguard #1).
2. Empty input, whitespace-only, emoji-only, 10k+ chars, paste-while-analyzing guards.
3. Unknown language / no keyword hits → generic map + prominent "type not certain" notice.
4. Re-analyze after user edits: diff preview of what will change; confirm dialog (from Day 16).

**Files:** CREATE: `src/components/TypeChooserModal.vue`. UPDATE: `PasteBox.vue`, `stores/session.ts`.

**Expected Output:** Every degenerate input produces a clear, honest state — never a wrong confident result.
**Acceptance Criteria:** Fixture set of 8 edge inputs behaves per spec; no console errors.
**Definition of Done:** Edge-case E2E spec green.
**Dependencies:** Day 19. **Blocks:** Day 21.
**Estimated effort:** 5–6 h. **Risk/Notes:** Keep the chooser honest — show *why* each candidate type was suggested (keyword evidence).

---

### DAY 21 — Responsive + Accessibility Full Pass

**Phase:** 3
**Goal:** WCAG-conscious, fully responsive product; Phase 3 checkpoint.
**Why:** Roadmap rule 22; PDF requires usable three-panel UI on any device.

- Frontend: REQUIRED | Testing: REQUIRED (a11y)

**Implementation Tasks:**
1. Mobile layout: panel tabs with sticky top bar; highlight panel scrolls to top on focus.
2. A11y: semantic landmarks, focus-visible rings, aria-labels on icon buttons, status conveyed by text + colour (not colour alone), form error association, contrast check on amber/green pairs.
3. Keyboard flow test: paste → analyze → tab through grid → edit brief → copy — complete without mouse.
4. `prefers-reduced-motion` respected on all animations. **CHECKPOINT 2** (Phase 3 complete).

**Files:** UPDATE: all components; `tailwind.config.js` (motion tokens).

**Expected Output:** Lighthouse a11y ≥ 90 on the analysis flow.
**Acceptance Criteria:** Keyboard-only critical flow passes; contrast AA on status colours.
**Definition of Done:** Checkpoint 2 verified; screenshots at 375/768/1280 px archived in `docs/`.
**Dependencies:** Day 20. **Blocks:** Days 22–26.
**Estimated effort:** 5–6 h. **Risk/Notes:** Amber-on-white contrast — use amber-700 text tokens, not amber-400.

---

### DAY 22 — Classifier Evaluation Suite (30 requests / 5 types)

**Phase:** 4 — Testing & Hardening
**Goal:** The PDF-mandated evaluation: ~30 requests across five project types.
**Why:** PDF Section 9 — unit tests for classifier margins using ~30 requests.

- Frontend: NOT REQUIRED | Testing: REQUIRED (main work)

**Implementation Tasks:**
1. Lock `tests/fixtures/` to 30 requests: 6 per type + 3 ambiguous + 3 edge (empty-ish, mixed-type, non-English).
2. Author expected outcomes per fixture (type + margin class + needsUserChoice flag).
3. Run suite; tune keyword weights in `data/keywords.json` until accuracy ≥ 90% and every ambiguity surfaces needsUserChoice (not a silent guess).
4. Record final accuracy table in `docs/evaluation.md`.

**Files:** CREATE: `tests/fixtures/*` (final), `tests/evaluation.spec.ts`, `docs/evaluation.md`.

**Expected Output:** Green 30-request suite + accuracy report.
**Acceptance Criteria:** ≥ 90% type accuracy; 0 silent wrong guesses (ambiguity always surfaces choice).
**Definition of Done:** CI runs the full suite on every PR.
**Dependencies:** Day 21. **Blocks:** Day 23.
**Estimated effort:** 5–6 h (fixture writing is parallelizable: 1 member per type). **Risk/Notes:** Fixtures must be realistic chat-style text, not synthetic grammar.

---

### DAY 23 — Matcher + Scorer + Quote-Invariant Tests

**Phase:** 4
**Goal:** Complete engine test coverage per PDF Section 9.
**Why:** "Check that every Confirmed slot has a quote; score tests (empty = 0%)."

- Frontend: NOT REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. Matcher tests across all 6 maps: per-type fixtures → expected statuses per slot.
2. Quote invariant test run over ALL fixtures × maps: every Confirmed/Unclear slot has a real substring quote.
3. Scorer property tests: 0% empty, 100% all-confirmed, monotonicity (confirming a slot never lowers score), blocker list ordering.
4. Coverage report — engine module target ≥ 90% lines.

**Files:** UPDATE: `tests/matcher.spec.ts`, `tests/scorer.spec.ts`, `tests/quote-invariant.spec.ts`. CREATE: `tests/coverage` config.

**Expected Output:** Engine suite green with ≥ 90% coverage on `src/engine/`.
**Acceptance Criteria:** PDF worked example assertions all pass.
**Definition of Done:** No skipping tests; flaky tests fixed same day.
**Dependencies:** Day 22. **Blocks:** Day 24.
**Estimated effort:** 5–6 h. **Risk/Notes:** If a map pattern is wrong, fix the map (data), not the test.

---

### DAY 24 — E2E Critical Flows (Playwright)

**Phase:** 4
**Goal:** Automated browser tests of the 3 critical user journeys.
**Why:** Roadmap rule 23 — E2E on critical journeys; protects the demo.

- Frontend: PARTIAL (fixes) | Testing: REQUIRED

**Implementation Tasks:**
1. Journey 1 — happy path: paste bakery request → analyze → correct panels → edit brief → copy questions → export Markdown.
2. Journey 2 — ambiguity: paste mixed request → TypeChooserModal → choose type → map loads → type chip shows choice.
3. Journey 3 — persistence & privacy: paste → reload → restore banner → clear session → storage empty.
4. Run in CI on every PR; fix any found bugs immediately (bug log in `docs/`).

**Files:** CREATE: `tests/e2e/critical-flows.spec.ts` (3 journeys).

**Expected Output:** 3 green E2E journeys in CI.
**Acceptance Criteria:** Journeys pass on chromium + webkit locally.
**Definition of Done:** Zero known P1/P2 bugs open from E2E runs.
**Dependencies:** Day 23. **Blocks:** Day 25.
**Estimated effort:** 5–6 h. **Risk/Notes:** Use stable data-testid hooks, not text selectors.

---

### DAY 25 — Bug Bash + Performance (bundle, Lighthouse)

**Phase:** 4
**Goal:** Team-wide bug bash + performance budgets.
**Why:** Capacity budget rule 33G: initial JS < 200 KB gzip; LCP < 2.5 s.

- Frontend: REQUIRED | Testing: REQUIRED | DevOps: PARTIAL (Lighthouse CI)

**Implementation Tasks:**
1. 2-hour structured bug bash: all 4 members test weird real requests; triage into P1/P2/P3.
2. Fix P1s same day; P2s scheduled Day 26.
3. Bundle audit: `rollup-plugin-visualizer`; lazy-load Playwright-free paths; ensure decision-map JSONs don't all ship in initial chunk (dynamic import per type).
4. Lighthouse CI in pipeline: performance ≥ 90, a11y ≥ 90 on the app.

**Files:** UPDATE: components per fixes; `vite.config.ts` (chunking); `.github/workflows/ci.yml` (Lighthouse step).

**Expected Output:** P1 = 0; Lighthouse perf + a11y ≥ 90; initial JS < 200 KB gzip.
**Acceptance Criteria:** Budgets verified in CI, not locally only.
**Definition of Done:** Bug log updated with statuses.
**Dependencies:** Day 24. **Blocks:** Day 26.
**Estimated effort:** 6–7 h. **Risk/Notes:** Dynamic-import maps — matcher must await map load; keep a tiny loading state.

---

### DAY 26 — Cross-Browser / Mobile Fixes + Hardening Close-out

**Phase:** 4
**Goal:** Phase 4 checkpoint — hardening complete.
**Why:** Real clients will open this on phones and Safari; PDF test plan includes manual runs.

- Frontend: REQUIRED | Testing: REQUIRED

**Implementation Tasks:**
1. Cross-browser matrix: Chrome, Firefox, Safari, Edge + Android Chrome, iOS Safari — run 3 E2E journeys manually where Playwright can't.
2. Fix P2 bugs from Day 25; re-run full unit + E2E suites.
3. Manual run per PDF test plan: the problem-statement example + one non-website request, recorded with screenshots into `docs/evaluation.md`.
4. **CHECKPOINT 3** (Phase 4 complete): all suites green, budgets green.

**Files:** UPDATE: fixes across components; `docs/evaluation.md`.

**Expected Output:** Hardening close-out report.
**Acceptance Criteria:** No broken flow on any tested browser/viewport.
**Definition of Done:** Checkpoint 3 passed.
**Dependencies:** Day 25. **Blocks:** Days 27–29.
**Estimated effort:** 5–6 h. **Risk/Notes:** iOS clipboard quirks — verify the copy fallback on a real device.

---

### DAY 27 — README, Documentation & Demo Script

**Phase:** 5 — Docs & Compliance
**Goal:** Documentation plan (rule 33I) fulfilled; demo readiness.
**Why:** "README (run locally in < 10 min)" + demo script for submission.

- Frontend: NOT REQUIRED | Documentation: REQUIRED

**Implementation Tasks:**
1. README: what it is, 10-minute local setup, scripts, env (points to `.env.example` — "MVP needs NO keys"), architecture diagram, how to add a new project type JSON.
2. `docs/demo-script.md`: 5-minute demo flow using the PDF bakery example + one mobile-app request; scripted clicks + expected screens.
3. `docs/decision-map-authoring.md` final review: schema reference + worked mini-example of adding a type.
4. API-freeze note: engine module signatures documented.

**Files:** UPDATE: `README.md`, `docs/*`. CREATE: `docs/demo-script.md`.

**Expected Output:** A new developer can run locally in < 10 min following README only.
**Acceptance Criteria:** Fresh-clone run test performed by one member who didn't write README.
**Definition of Done:** Docs merged; demo script rehearsed once.
**Dependencies:** Day 26. **Blocks:** Day 30.
**Estimated effort:** 4–5 h. **Risk/Notes:** README must state privacy promise + "no AI at runtime" explicitly.

---

### DAY 28 — Security / Privacy Review + Disclosure + Content QA

**Phase:** 5
**Goal:** Security & privacy review (rule 21/26) + submission disclosure + final map content QA.
**Why:** PDF Sections 8 & 11 are compliance-critical for submission.

- Frontend: PARTIAL (fixes) | Security: REQUIRED | Documentation: REQUIRED

**Implementation Tasks:**
1. Security review: XSS via pasted text (verify quote rendering escapes HTML — use text nodes, not v-html), CSP meta tag, no `eval`, dependency audit (`npm audit` clean of criticals).
2. Privacy review: confirm zero network calls carrying text (verify with devtools network log on full flow); localStorage contents audited; clear-control verified.
3. Disclosure: list all libraries + licences (PDF Section 11); note any AI assistance used during development; "runtime uses no AI" statement.
4. Content QA of all 6 maps: question templates read naturally; no typos; priorities sensible. Final privacy page text (in-app "Your text never leaves the browser" note).

**Files:** UPDATE: `index.html` (CSP), `README.md` (disclosure), `docs/disclosure.md` (new), maps if needed.

**Expected Output:** Security/privacy checklist all green; disclosure doc complete.
**Acceptance Criteria:** `npm audit` no critical/high; network log shows zero outbound text.
**Definition of Done:** Leader sign-off.
**Dependencies:** Day 26. **Blocks:** Day 29.
**Estimated effort:** 4–5 h. **Risk/Notes:** XSS is the only realistic attack surface — test with `<script>` and `"><img src=x onerror=...>` payloads as fixtures.

---

### DAY 29 — Production Deploy + CI/CD Final Wiring

**Phase:** 6 — Deploy & Launch
**Goal:** Production URL live via CI/CD with rollback plan.
**Why:** Deployment topology (7.5) goes live; pipeline gate table enforced.

- Frontend: PARTIAL | DevOps/Cloud: REQUIRED | Testing: REQUIRED (smoke)

**Implementation Tasks:**
1. Connect Cloudflare Pages to the repo; production branch `main`; preview builds on PRs. Alternatives documented (Netlify/Vercel) — build is portable.
2. CI final gate order: lint → typecheck → unit (30-request suite) → build → E2E → deploy → post-deploy smoke (health check: app loads, one fixture analysis runs).
3. Rollback plan: redeploy previous git tag/commit via Pages UI — documented in `docs/runbook.md` (one page: rollback, clear-cache, "site down" steps).
4. Deploy token in GitHub Secrets only (never in code).

**Files:** CREATE: `docs/runbook.md`. UPDATE: `.github/workflows/ci.yml` (deploy job).

**Expected Output:** Live URL + green end-to-end pipeline.
**Acceptance Criteria:** Post-deploy smoke passes; rollback rehearsed once (deploy previous commit intentionally).
**Definition of Done:** Production URL recorded in README.
**Dependencies:** Days 5, 28. **Blocks:** Day 30.
**Estimated effort:** 4–5 h. **Risk/Notes:** Custom domain optional — skip if not free; Pages subdomain is fine for MVP.

---

### DAY 30 — Launch Day: Final Smoke, Analytics, Handover

**Phase:** 6
**Goal:** Launch, verify, monitor, hand over.
**Why:** Rule 32 final sequence ends here.

- Frontend: PARTIAL (hotfixes only) | DevOps: REQUIRED | Testing: REQUIRED | Documentation: PARTIAL

**Implementation Tasks:**
1. Final smoke on production URL: all 3 E2E journeys + the PDF worked example, on production, from 2 different networks/devices.
2. Privacy-friendly analytics only (host's aggregate analytics or a single counter event "analysis run" — no text, no PII, no third-party tracker).
3. Launch checklist (Section 32) executed item-by-item and recorded.
4. Handover: individual contribution statements (PDF Section 12) completed; demo rehearsal; V2 backlog parked (opt-in AI type detection with free keys — see `env.example`; saved-brief library; more types).

**Files:** UPDATE: `README.md` (live URL + V2 backlog), `docs/launch-checklist.md` (new, recorded).

**Expected Output:** Live product + recorded launch checklist + rehearsed demo.
**Acceptance Criteria:** Checklist 100% ticked; demo runs end-to-end without developer tools open.
**Definition of Done:** LAUNCH. **Dependencies:** Day 29. **Estimated effort:** 4–5 h. **Risk/Notes:** Freeze deploys on launch day except P0 hotfixes.

---

## 17. Weekly Milestones

| Week | Days | Milestone | Expected product capability |
|---|---|---|---|
| Week 1 | 1–7 | **Planning + Foundation + Classifier** | Problem locked; CI green; pipeline skeleton + working type classifier with tie-break contract |
| Week 2 | 8–14 | **All Maps + Engine + UI Shell + Highlights** | 6 decision maps validated; matcher + scorer complete (Checkpoint 1); three-panel shell with highlighted original text |
| Week 3 | 15–21 | **Full Product UI** | Map grid, editable brief, questions, checklist, export/print, persistence, edge states, a11y (Checkpoint 2) |
| Week 4 | 22–30 | **Hardening + Launch** | 30-request suite, E2E, perf budgets, docs, compliance, production deploy, LAUNCH |

## 18. API / Backend Milestones

**N/A by design** — BriefMap is a static client-only app (PDF Section 7). There is no backend API. The equivalent "contract" milestones are the engine API freezes:
- Day 6: data model types frozen.
- Day 12: engine API frozen (`classify`, `match`, `score`, `questions`) — UI consumes only these.
- Day 29: deploy pipeline "API" (CI gates) frozen.

## 19. Database Milestones

**N/A by design** — no database (Section 11 of this roadmap). Persistence milestones:
- Day 6: `utils/storage.ts` contract (namespaced key, debounce, quota guard).
- Day 19: session persistence + clear-control verified by E2E.
- Day 30: storage audit confirms only user-pasted session data, versioned key.

## 20. Frontend Milestones

| Milestone | Day | Capability |
|---|---|---|
| App shell + top bar | 13 | Three-panel layout, changeable type chip, score display |
| Highlights | 14 | Green/amber quote marks in original text |
| Map grid | 15 | Status-grouped slots, click → highlight |
| Editable brief | 16 | Confirmed-only brief, "To be confirmed" rule |
| Questions + copy | 17 | Blocker-first list, Clipboard API |
| Checklist + export | 18 | Markdown export + print stylesheet |
| Persistence + edges | 19–20 | Restore/clear, chooser modal, honest empty states |
| Responsive + a11y | 21 | Mobile tabs, keyboard flows, Lighthouse a11y ≥ 90 |

## 21. CI/CD Pipeline Diagram + Gate Table

```mermaid
flowchart LR
    C[Commit / PR] --> L[ESLint + Prettier]
    L --> T[vue-tsc typecheck]
    T --> UT[Vitest unit + 30-request suite]
    UT --> B[Vite build]
    B --> A[Lighthouse a11y + perf budgets]
    A --> PV[Cloudflare Pages preview]
    PV --> E2E[Playwright critical flows]
    E2E --> PR{Manual review}
    PR -->|approve| PROD[Production deploy]
    PROD --> SM[Post-deploy smoke: fixture analysis on prod]
    SM --> MO[Host analytics]
    PR -->|reject| RB[Stop - no deploy]
```

| Stage | Gate condition | On failure | Blocks deploy? |
|---|---|---|---|
| Lint | 0 errors | Fix before merge | Yes |
| Typecheck | 0 errors | Fix | Yes |
| Unit + evaluation suite | 100% pass, accuracy ≥ 90% | Fix map/keywords (data), not tests | Yes |
| Build | Compiles, JS < 200 KB gzip | Fix chunking | Yes |
| Lighthouse | perf ≥ 90, a11y ≥ 90 | Fix | Yes |
| Preview E2E | 3 journeys pass | Fix | Yes |
| Production smoke | Fixture analysis works on prod | Rollback | Yes |

## 22. Testing Strategy

| Layer | Scope | Tool | When |
|---|---|---|---|
| Unit — classifier | margins, tie-break, 5 types | Vitest | Day 7, 22 |
| Unit — matcher | patterns, vague triggers, quotes, offsets | Vitest | Day 11, 23 |
| Unit — scorer | weights, 0%/100%, monotonicity | Vitest | Day 12, 23 |
| Invariant | every Confirmed/Unclear slot has a real substring quote | Vitest | Day 11, 23 (PDF-mandated) |
| Evaluation | ~30 requests across 5 types, ≥ 90% accuracy | Vitest + fixtures | Day 22 |
| Component | panels, top bar, chooser modal | Vitest + Vue Test Utils | Days 13–20 |
| E2E | 3 critical journeys | Playwright | Day 24, every PR |
| A11y | keyboard flow, contrast, screen-reader labels | manual + axe/Lighthouse | Day 21, 25 |
| Manual | PDF worked example + one non-website request | scripted | Day 26, 30 |
| Security | XSS payloads, network log audit, npm audit | fixtures + devtools | Day 28 |

Testing is distributed across phases (Days 7, 11, 12, 22–26, 28, 30) — never left to the final day.

## 23. Security & Threat Model Strategy (STRIDE-lite)

| Threat | Applies to | Attack scenario | Existing control | Remaining risk | Action |
|---|---|---|---|---|---|
| Spoofing | N/A (no auth) | — | No accounts exist | None | N/A |
| Tampering | Pasted text rendering | XSS via `<script>` in request/quotes | Text-node rendering (no v-html), escaping, CSP | Low | Required in MVP (Day 28) |
| Repudiation | N/A (no server) | — | Nothing to dispute server-side | None | N/A |
| Information disclosure | localStorage | Shared computer leaks pasted text | One-click clear + restore banner + no transmission | Medium (user habit) | Clear control in MVP (Day 19); optional auto-clear timer (V2) |
| Denial of service | N/A (static CDN) | — | CDN absorbs; no origin to attack | None | N/A |
| Elevation of privilege | N/A (no roles) | — | No roles exist | None | N/A |

Secrets rule: no secrets in code, ever. The only future secret (optional AI key, V2) lives in `.env.local` (gitignored) or platform secrets — never committed.

## 24. DevOps / Deployment Strategy

- **Environments:** Local (dev server) → Preview (Cloudflare Pages per-PR) → Production (`main`).
- **CI/CD:** GitHub Actions per Section 21; deploy = build artifact push, ~60 s.
- **Secrets:** none needed for MVP; future tokens in GitHub Secrets only.
- **Monitoring:** Cloudflare Pages analytics (aggregate) + Lighthouse CI budgets; error tracking via console error capture in a lightweight window.onerror logger writing to… nowhere (V2: optional Sentry free tier if ever needed).
- **Backup:** repository = the product (config/maps are code); no DB backups needed. localStorage is the user's own device.
- **Rollback:** redeploy previous tag (rehearsed Day 29); runbook in `docs/runbook.md`.

## 25. Success Metrics, KPIs & SLOs

| Level | Metric | Target | Measured by | Reviewed when |
|---|---|---|---|---|
| Product KPI | Analysis runs per week | ≥ 20/week [ASSUMPTION] | Host analytics (aggregate count only) | Weekly |
| Product quality | Type-classification accuracy on locked suite | ≥ 90% | Vitest evaluation suite (Day 22) | Per map change |
| Reliability | Paste → result latency | < 1 s (p95) — local compute | Lighthouse CI + manual stopwatch | Per release |
| Reliability | App availability | 99.9% (static CDN) | Host status | Weekly |
| Quality | 0 known P1 bugs; quote invariant 100% | enforced | CI + invariant test | Per release |
| Trust | Confirmed slots with citations | 100% (absolute) | quote-invariant test | Every PR |

Every number above has a measurable source — nothing is "checked manually" except the scripted manual runs recorded in `docs/evaluation.md`.

## 26. Cost Estimation & Capacity Plan

| Item | Free tier limit | Expected MVP usage | Overage risk | Monthly cost at MVP scale | Cost at 10× scale |
|---|---|---|---|---|---|
| Cloudflare Pages | Unlimited static requests, 500 builds/mo [verify current] | Well within | None | ₹0 | ₹0 (still static) |
| GitHub Actions | 2,000 min/mo free (public repos unlimited) | < 300 min/mo | None | ₹0 | ₹0 (public repo) |
| localStorage | ~5 MB/device | < 100 KB/session | Device-only | ₹0 | ₹0 |
| AI (optional V2, Groq/Gemini free keys) | e.g. ~14,400 req/day (Groq 8B) / ~250 req/day (Gemini Flash) | Only if opted in | Rate-limit → app falls back to rules, never breaks | ₹0 | ₹0 while free tiers hold; else hard cap = disable AI fallback (rules continue) |

Guardrails: if any AI fallback is added later, it ships with a written hard cap and automatic rules-only fallback — cost spikes can never break the product. What we cut first under pressure: AI fallback → analytics → nothing else (nothing else costs money).

## 27. Feature Flags & Release Strategy

Simple, honest flags (no infrastructure needed):
- `VITE_ENABLE_AI_FALLBACK` (default off) — gates any future AI type detection; app ships dark without it.
- `VITE_ENABLE_SAVED_BRIEFS` (default off) — gates V2 brief library.

Release strategy: trunk-based; short-lived branches; every merge to `main` = release (deploy-based versioning); changelog entry per release in `docs/CHANGELOG.md`; rollback = redeploy previous tag. Flags recorded with owner + removal date — flags are debt.

## 28. Incident Response & Runbooks

- **Severity:** SEV1 (site down / wrong brief shown confidently — trust broken), SEV2 (feature degraded, e.g. a map misclassifying), SEV3 (cosmetic).
- **First response:** detect (host status / smoke) → contain (rollback deploy / turn off flag) → communicate (message affected users) → fix → post-mortem (what happened → impact → root cause → change → owner + date).
- **Runbooks at launch (Day 29, `docs/runbook.md`):** rollback to previous deploy; "site down" checklist; misbehaving decision map hotfix path (fix JSON → tests → redeploy — maps are data, fixes are fast).
- **Solo/on-call note (adapted for 4-person team):** leader is first responder; SEV1 response within 2 h during project period, SEV2/SEV3 next working day.
- Most likely incidents are SEV2 map-quality issues — which is exactly why Day 22's evaluation suite exists.

## 29. Environment & Configuration Matrix

| Concern | Local | Preview (per PR) | Production |
|---|---|---|---|
| Hosting | `npm run dev` (localhost) | Cloudflare Pages preview URL | Cloudflare Pages production |
| Secrets | none needed; `.env.local` gitignored for future AI keys | none | none (MVP) |
| AI keys | optional, off by default | off | off (V2 only) |
| Data | localStorage (own device) | localStorage | localStorage |
| Logging | console debug | console | window.onerror capture, no PII |
| Maps | same JSON bundle | same | same (single immutable build) |

Every env var that can change per environment is documented in `.env.example` with comments — including the three optional free AI keys with their free-key links and alternatives.

## 30. Data Migration & Governance

- **Schema changes:** decision-map JSON changes ship as data changes **with tests** (maps have validation tests); a map change that alters statuses requires updating fixture expectations in the same PR — tested before merge, never edited blind.
- **localStorage schema:** versioned key `briefmap:v1:*`; a future v2 format ships a migrator (read v1 → transform → write v2); corrupted storage = start fresh with a warning, never crash.
- **Retention table:** pasted text + brief edits live in localStorage until user clicks Clear (or clears browser data); nothing retained server-side (there is no server); nothing in backups (nothing to back up).
- **PII inventory:** the only personal data is whatever the user pastes; it never leaves the device; access = the user only. Restore drill equivalent: Day 24 E2E Journey 3 (persist → restore → clear) is the recorded "restore test".

## 31. Documentation Plan

| Document | Audience | Owner | Created | Kept updated |
|---|---|---|---|---|
| README (run in < 10 min) | New developer / judge | Sagar | Day 27 | Every dependency change |
| Architecture + diagrams (Section 7) | Maintainers | Rudraksha | Day 1–6 | Every structural change |
| Decision-map authoring guide | Future map authors | Sandeep | Day 2 | Every schema change |
| Evaluation report (30-request suite) | Team / judges | Raj | Day 22 | Every fixture change |
| Runbook (rollback, outage, map hotfix) | Operator at 2 a.m. | Rudraksha | Day 29 | Every incident |
| Disclosure (libs, licences, AI-assistance) | Submission compliance | Sagar | Day 28 | Every dependency change |

## 32. Production Readiness Checklist

**Product**
- [ ] MVP scope complete — every PDF required capability implemented (traceability table audit)
- [ ] All critical flows work (paste → analyze → edit → copy/export)
- [ ] Out-of-scope items documented (accounts, AI runtime, integrations)

**Frontend**
- [ ] Responsive at 375/768/1280
- [ ] Loading / empty / error states for every panel
- [ ] A11y: keyboard flows, contrast, labels (Lighthouse ≥ 90)
- [ ] Production build passes, JS < 200 KB gzip

**Engine**
- [ ] 30-request suite ≥ 90% accuracy
- [ ] Quote invariant 100% (every Confirmed slot has citation)
- [ ] Score tests pass (empty = 0%)
- [ ] 6 maps validate against schema

**Security / Privacy**
- [ ] No secrets committed; `npm audit` clean
- [ ] XSS payload fixtures neutralized; no v-html anywhere
- [ ] Zero network transmission of pasted text (devtools-verified)
- [ ] Clear-my-text control works; localStorage versioned

**DevOps**
- [ ] CI gates all enforced (Section 21 table)
- [ ] Production deploy + preview deploys live
- [ ] Post-deploy smoke green
- [ ] Rollback rehearsed; runbook written

**Legal / Privacy / Compliance**
- [ ] Privacy note in-app ("your text never leaves the browser")
- [ ] Disclosure doc complete (libraries, licences, AI-assistance in building)
- [ ] No user data sold/shared; no trackers; no cookies beyond localStorage

## 33. Risks & Contingency Plans

| # | Risk | Likelihood | Impact | Contingency |
|---|---|---|---|---|
| 1 | Pattern authoring slower than planned (maps are the real work) | High | Medium | Parallel map work Days 9–10 (2 members); conservative patterns first, broaden only with test evidence |
| 2 | Classifier accuracy < 90% at Day 22 | Medium | High | Tune `keywords.json` (data, no code); ambiguous cases route to user choice — honest fallback already designed |
| 3 | Highlight offset drift after text normalization | Medium | Medium | Offsets computed on the exact pasted string; normalization map documented Day 11 |
| 4 | iOS/Safari clipboard quirks | Medium | Low | `execCommand` fallback shipped Day 17; real-device test Day 26 |
| 5 | Member availability gaps | Medium | Medium | Every day notes parallelizable work; leader rebalances weekly |
| 6 | Scope creep ("just add AI") | High | Medium | AI is parked in V2 with flags; env.example already documents the future path without building it |

## 34. Post-Launch / V2 Roadmap

1. **Opt-in AI type detection** (the only key-using feature): free Gemini/Groq/OpenRouter keys per `env.example`; rules-first, AI only on low margin; automatic fallback if key missing/quota hit; privacy note updated ("opt-in sends text to provider").
2. **User-made decision maps** (import/export JSON) — PDF future work.
3. **More project types** — new JSON files, zero code change (validated by authoring guide).
4. **Saved brief library** (still local; optional encrypted export).
5. **Share link** (optional, requires the first-ever backend — defer unless users ask).
6. Changelog + versioned map releases if maps are shared between users.

---

## Change Impact Rules

- **New feature** → estimate added days as: data (map/patterns) 0.5–1 d + engine 0.5–1 d + UI 1–2 d + tests 0.5–1 d; never silently squeeze into existing days.
- **Map/schema change** → fixtures + validation tests updated in the same PR; evaluation suite re-run.
- **Stack change** → violates rule 38 unless the whole team signs off; migrations are never mid-week.
- **Dependency addition** → justify vs "no-over-engineering" rule 37 + licence note in disclosure.

## GOLDEN RULE reminder

Every day above has a reason, every technology has a reason, and **every Confirmed slot must carry a quote** — the product's promise is that no assumption is ever silently presented as a fact. The 30-day plan delivers that promise with zero API keys, zero backend, and zero monthly cost.
