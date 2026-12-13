import { analyze } from '../features/analyze';
import { clearDraft, loadDraft } from '../services/storage';

function formatTimestamp(ts?: number): string {
  if (!ts) return 'Saved locally';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(ts));
  } catch {
    return 'Saved locally';
  }
}

export default function Dashboard() {
  const draft = loadDraft();
  const { submitted, override, questionLang = 'en', promoted = {}, updatedAt } = draft;
  const prefix = `${override ?? ''}:`;
  const scopedPromoted = Object.fromEntries(
    Object.entries(promoted)
      .filter(([k]) => !override || k.startsWith(prefix))
      .map(([k, v]) => [k.includes(':') ? k.split(':').slice(1).join(':') : k, v])
  );
  const result = submitted
    ? analyze(submitted, override, questionLang, scopedPromoted)
    : undefined;

  const startNew = () => {
    clearDraft();
    location.hash = '#/analyzer';
  };

  return (
    <main className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">
            Saved browser drafts and readiness status across your active scope.
          </p>
        </div>
        <button type="button" className="primary" onClick={startNew}>
          + New Analysis
        </button>
      </div>

      {result ? (
        <div className="draft-grid">
          <article className="draft-card">
            <div className="draft-card-top">
              <div className="draft-card-badges">
                <span className="type-badge">{result.type}</span>
                <span
                  className={`status-pill ${
                    result.openBlockers.length ? 'Missing' : 'Confirmed'
                  }`}
                >
                  {result.openBlockers.length} blockers open
                </span>
              </div>
              <span className="muted" style={{ fontSize: '12px' }}>
                Last edited: {formatTimestamp(updatedAt)}
              </span>
            </div>

            <div className="readiness-track" aria-hidden="true">
              <div
                className={`readiness-fill ${result.score >= 70 ? 'high' : ''}`}
                style={{ width: `${result.score}%` }}
              />
            </div>

            <dl className="draft-card-stats">
              <div className="stat-box">
                <dt>Readiness</dt>
                <dd className="mono">{result.score}%</dd>
              </div>
              <div className="stat-box">
                <dt>Open Blockers</dt>
                <dd className="mono">{result.openBlockers.length}</dd>
              </div>
              <div className="stat-box">
                <dt>Open Questions</dt>
                <dd className="mono">{result.questions.length}</dd>
              </div>
            </dl>

            <p className="clip muted">{submitted}</p>

            <div className="draft-card-footer">
              <span className="muted" style={{ fontSize: '12px' }}>
                Stored privately in localStorage
              </span>
              <a className="button primary" href="#/analyzer">
                Continue Brief →
              </a>
            </div>
          </article>
        </div>
      ) : (
        <div className="empty-state">
          <p>No saved analysis draft yet.</p>
          <a className="button primary" href="#/analyzer">
            Analyze your first request →
          </a>
        </div>
      )}
    </main>
  );
}
