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

## 12. System Architecture

Client-only SPA (diagram 7.1). Pipeline: `Paste → Validate → Classify → (tie? user chooses) → Load map → Match slots → Score → Render three panels → Export`. All modules pure and unit-testable; UI reads only from the Pinia store; no side effects except localStorage.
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
