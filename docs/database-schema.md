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
## 11. Free Cloud / Database Plan + API Key Possibility

**Database: NONE.** There is no backend and no database (PDF Section 7: "Static site; no backend", Section 8: "Text stays in the browser"). Persistence = browser `localStorage` only. So no Supabase/Neon/Atlas needed — nothing to migrate, nothing to back up, no DB free-tier risk.

## 30. Data Migration & Governance

- **Schema changes:** decision-map JSON changes ship as data changes **with tests** (maps have validation tests); a map change that alters statuses requires updating fixture expectations in the same PR — tested before merge, never edited blind.
- **localStorage schema:** versioned key `briefmap:v1:*`; a future v2 format ships a migrator (read v1 → transform → write v2); corrupted storage = start fresh with a warning, never crash.
- **Retention table:** pasted text + brief edits live in localStorage until user clicks Clear (or clears browser data); nothing retained server-side (there is no server); nothing in backups (nothing to back up).
- **PII inventory:** the only personal data is whatever the user pastes; it never leaves the device; access = the user only. Restore drill equivalent: Day 24 E2E Journey 3 (persist → restore → clear) is the recorded "restore test".
