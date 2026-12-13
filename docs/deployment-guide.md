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
## 24. DevOps / Deployment Strategy

- **Environments:** Local (dev server) → Preview (Cloudflare Pages per-PR) → Production (`main`).
- **CI/CD:** GitHub Actions per Section 21; deploy = build artifact push, ~60 s.
- **Secrets:** none needed for MVP; future tokens in GitHub Secrets only.
- **Monitoring:** Cloudflare Pages analytics (aggregate) + Lighthouse CI budgets; error tracking via console error capture in a lightweight window.onerror logger writing to… nowhere (V2: optional Sentry free tier if ever needed).
- **Backup:** repository = the product (config/maps are code); no DB backups needed. localStorage is the user's own device.
- **Rollback:** redeploy previous tag (rehearsed Day 29); runbook in `docs/runbook.md`.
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

## Is repo ke liye
- Frontend: Vercel par repo root import karein (`vercel.json` use hoga). AI flag off rakhein.
- Backend (optional): alag Node host par `npm run build -w backend`, phir `node backend/dist/server.js`; frontend host par `/api` ko us URL par rewrite karna hoga.
