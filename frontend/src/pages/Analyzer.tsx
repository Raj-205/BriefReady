import { useEffect, useId, useState } from 'react';
import { analyze } from '../features/analyze';
import TypeChooser from '../components/analyzer/TypeChooser';
import OriginalRequest from '../components/analyzer/OriginalRequest';
import MapGrid from '../components/decision-map/MapGrid';
import BriefPanel from '../components/brief/BriefPanel';
import Checklist from '../components/brief/Checklist';
import type { ProjectType } from '../../../shared/types';
import { MAPS } from '../../../shared/schemas';
import ExportBar from '../components/common/ExportBar';
import { briefMarkdown } from '../utils/export';
import { loadDraft, saveDraft, clearDraft, EMPTY } from '../services/storage';
import AiSuggest from '../components/analyzer/AiSuggest';
import { formatWhatsAppQuestions, type QuestionLanguage } from '../engine';

const QUICK_SAMPLES: Array<{ label: string; text: string }> = [
  {
    label: 'WhatsApp E-commerce',
    text: 'Bhai ek ecommerce site chahiye kapdo ki, 5 pages (Home, Shop, Product, About, Contact), COD aur UPI payment chahiye, budget 25k, launch next weekend tak, modern aur clean look.',
  },
  {
    label: 'Hinglish Reel Edit',
    text: '10 Hinglish fitness IG reels chahiye, 45 sec each, captions, music, Google Drive raw footage ready hai, Budget 5000, agle hafte tak deliver karni hai.',
  },
  {
    label: 'n8n Automation',
    text: 'Automate website form -> Google Sheets + WhatsApp via n8n webhook, (~8,000 SKUs/day), send error webhooks to Teams, budget ₹1,20,000/month, launch Q3 2026.',
  },
];

export default function Analyzer() {
  const [draft, setDraft] = useState(loadDraft);
  const [active, setActive] = useState<string>();
  const [saved, setSaved] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const requestInputId = useId();
  const initialTypeId = useId();

  const {
    text,
    submitted,
    override,
    isTypeManuallyLocked,
    questionLang = 'en',
    edits,
    ticks,
    promoted = {},
    excludedQuestions = {},
  } = draft;

  const update = (patch: Partial<typeof draft>) =>
    setDraft((d) => ({ ...d, ...patch, updatedAt: Date.now() }));

  useEffect(() => {
    setSaved(saveDraft(draft));
  }, [draft]);

  const activeTypeKey = isTypeManuallyLocked && override ? override : override;
  const preliminaryType = activeTypeKey ?? '';
  const scopedPromoted = Object.fromEntries(
    Object.entries(promoted)
      .filter(([k]) => !preliminaryType || k.startsWith(`${preliminaryType}:`))
      .map(([k, v]) => [k.includes(':') ? k.split(':').slice(1).join(':') : k, v])
  );

  const result = submitted
    ? analyze(submitted, activeTypeKey, questionLang, scopedPromoted)
    : undefined;

  const prefix = `${result?.type ?? ''}:`;
  const mine = Object.fromEntries(
    Object.entries(edits)
      .filter(([k]) => k.startsWith(prefix))
      .map(([k, v]) => [k.slice(prefix.length), v])
  );

  const runWithText = (targetText: string) => {
    const keepLocked = Boolean(isTypeManuallyLocked && override);
    const sameText = targetText === submitted;
    update({
      text: targetText,
      submitted: targetText,
      override: keepLocked ? override : undefined,
      isTypeManuallyLocked: keepLocked,
      edits: sameText ? edits : {},
      ticks: sameText ? ticks : {},
      promoted: sameText ? promoted : {},
      excludedQuestions: sameText ? excludedQuestions : {},
    });
    setActive(undefined);
    setConfirmDelete(false);
  };

  const blockers = result?.openBlockers.length ?? 0;

  const suggestedType =
    result &&
    isTypeManuallyLocked &&
    result.detectedScore > 0 &&
    result.detectedType !== result.type
      ? result.detectedType
      : undefined;

  const checkedQuestions = (result?.questionItems ?? []).filter(
    (q) => !excludedQuestions[prefix + q.slotId]
  );

  const whatsappText = formatWhatsAppQuestions(
    checkedQuestions.map((q) => ({ label: q.slotLabel, text: q.text })),
    questionLang
  );

  const handlePromote = (slotId: string, confirmedValue: string) => {
    update({
      promoted: { ...promoted, [prefix + slotId]: confirmedValue },
      edits: { ...edits, [prefix + slotId]: confirmedValue },
    });
  };

  return (
    <main className="analyzer">
      <header className="analyzer-header">
        <div className="analyzer-header-left">
          <h1>Analyzer</h1>
          {result ? (
            <>
              <TypeChooser
                type={result.type}
                unsure={result.needsUserChoice}
                top2={result.top2}
                locked={isTypeManuallyLocked}
                suggestedType={suggestedType}
                onChange={(t) =>
                  update({ override: t, isTypeManuallyLocked: true })
                }
                onUnlock={() =>
                  update({ override: undefined, isTypeManuallyLocked: false })
                }
              />
              {import.meta.env.VITE_ENABLE_AI_FALLBACK === 'true' &&
                result.needsUserChoice &&
                !isTypeManuallyLocked && (
                  <AiSuggest
                    key={submitted}
                    text={submitted}
                    onType={(t) =>
                      update({ override: t, isTypeManuallyLocked: true })
                    }
                  />
                )}
            </>
          ) : (
            <label className="type-label" htmlFor={initialTypeId}>
              <span>Project type</span>
              <select
                id={initialTypeId}
                className="pill-select"
                value={isTypeManuallyLocked && override ? override : ''}
                onChange={(e) => {
                  const value = e.target.value as ProjectType | '';
                  if (!value) {
                    update({ override: undefined, isTypeManuallyLocked: false });
                  } else {
                    update({ override: value, isTypeManuallyLocked: true });
                  }
                }}
              >
                <option value="">Auto-detect</option>
                {Object.keys(MAPS).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {result && (
          <div className="readiness-meter" aria-live="polite">
            <div className="readiness-meta">
              <span className="readiness-score">
                {result.score}% Ready · {blockers}{' '}
                {blockers === 1 ? 'Blocker' : 'Blockers'}
              </span>
              <span className="readiness-guide">Weighted guide</span>
            </div>
            <div className="readiness-track" aria-hidden="true">
              <div
                className={`readiness-fill ${result.score >= 70 ? 'high' : ''}`}
                style={{ width: `${result.score}%` }}
              />
            </div>
          </div>
        )}
      </header>

      <div className="panels">
        <article className="panel-card">
          <div className="panel-header">
            <h2>Client Request</h2>
            <span className="panel-subtitle">100% browser-local</span>
          </div>

          <label className="visually-hidden" htmlFor={requestInputId}>
            Client request
          </label>
          <textarea
            id={requestInputId}
            className="request-input"
            rows={7}
            maxLength={10000}
            value={text}
            placeholder="Paste a client WhatsApp message, email, or call note..."
            onChange={(e) => update({ text: e.target.value })}
          />

          {!text.trim() && (
            <div className="sample-chips" aria-label="Quick sample requests">
              <span className="sample-chips-label">Try sample:</span>
              {QUICK_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  className="sample-chip"
                  onClick={() => runWithText(sample.text)}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            className="primary analyze-cta"
            disabled={!text.trim()}
            onClick={() => runWithText(text)}
          >
            Analyze Request
          </button>

          {result && (
            <>
              <span className="request-preview-label">
                Highlighted Citations
              </span>
              <OriginalRequest
                text={submitted}
                slots={result.slots}
                active={active}
              />
            </>
          )}
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <h2>Decision Map</h2>
            <span className="panel-subtitle">
              {result ? `${result.slots.length} checkpoints` : 'Triage'}
            </span>
          </div>

          {result ? (
            <MapGrid
              slots={result.slots}
              active={active}
              onSelect={setActive}
              onPromote={handlePromote}
            />
          ) : (
            <div className="empty-state">
              Run an analysis to inspect Confirmed, Unclear, and Missing scope
              items.
            </div>
          )}
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <h2>Brief &amp; Questions</h2>
            <span className="panel-subtitle">Editable deliverable</span>
          </div>

          {result ? (
            <>
              <div className="brief-section">
                <div className="brief-section-title">
                  <span>Structured Brief</span>
                  <span>Click any field to edit</span>
                </div>
                <BriefPanel
                  slots={result.slots}
                  edits={mine}
                  onEdit={(id, v) =>
                    update({ edits: { ...edits, [prefix + id]: v } })
                  }
                />
              </div>

              <div className="brief-section">
                <div className="brief-section-title">
                  <span>Deliverables Checklist</span>
                </div>
                <Checklist
                  slots={result.slots}
                  ticks={Object.fromEntries(
                    result.slots.map((x) => [x.id, ticks[prefix + x.id]])
                  )}
                  onTick={(id, v) =>
                    update({ ticks: { ...ticks, [prefix + id]: v } })
                  }
                />
              </div>

              <div className="brief-section">
                <div className="brief-section-title">
                  <span>Questions to Ask Client ({checkedQuestions.length})</span>
                  <div
                    className="lang-toggle"
                    role="group"
                    aria-label="Questions language"
                  >
                    <button
                      type="button"
                      aria-pressed={questionLang === 'en'}
                      onClick={() => update({ questionLang: 'en' as QuestionLanguage })}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      aria-pressed={questionLang === 'hinglish'}
                      onClick={() =>
                        update({ questionLang: 'hinglish' as QuestionLanguage })
                      }
                    >
                      Hinglish
                    </button>
                  </div>
                </div>

                {result.questionItems.length ? (
                  <ol className="questions-list">
                    {result.questionItems.map((q, index) => {
                      const isIncluded = !excludedQuestions[prefix + q.slotId];
                      return (
                        <li key={q.slotId}>
                          <label
                            className={`question-check ${
                              isIncluded ? '' : 'is-unchecked'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isIncluded}
                              onChange={(e) =>
                                update({
                                  excludedQuestions: {
                                    ...excludedQuestions,
                                    [prefix + q.slotId]: !e.target.checked,
                                  },
                                })
                              }
                            />
                            <span>
                              <strong className="mono">{index + 1}.</strong>{' '}
                              {q.text}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className="muted" style={{ fontSize: '13px' }}>
                    All checkpoints are confirmed — no open client questions.
                  </p>
                )}

                <ExportBar
                  markdown={briefMarkdown(result.slots, mine)}
                  questions={checkedQuestions.map((q) => q.text)}
                  whatsappText={whatsappText}
                />
              </div>
            </>
          ) : (
            <div className="empty-state">
              Confirmed details populate here. Missing or vague items default to
              “To be confirmed”.
            </div>
          )}
        </article>
      </div>

      <footer className="analyzer-footer">
        <span>
          {saved
            ? 'Draft saved locally in this browser.'
            : 'Unable to persist draft in browser storage.'}
        </span>

        {confirmDelete ? (
          <span role="alert">
            Clear saved draft?{' '}
            <button
              type="button"
              className="btn-danger"
              style={{ padding: '4px 10px', fontSize: '12px' }}
              onClick={() => {
                clearDraft();
                setDraft(EMPTY);
                setActive(undefined);
                setConfirmDelete(false);
              }}
            >
              Confirm delete
            </button>{' '}
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '4px 8px', fontSize: '12px' }}
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </button>
          </span>
        ) : (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setConfirmDelete(true)}
          >
            Delete my data
          </button>
        )}
      </footer>

      {result && (
        <pre className="printout">{briefMarkdown(result.slots, mine)}</pre>
      )}
    </main>
  );
}
