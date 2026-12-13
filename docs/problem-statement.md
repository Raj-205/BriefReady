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

