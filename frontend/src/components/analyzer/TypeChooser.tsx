import { useId, useState } from 'react';
import type { ProjectType } from '../../../../shared/types';
import { MAPS } from '../../../../shared/schemas';

interface Props {
  type: ProjectType;
  unsure: boolean;
  top2: ProjectType[];
  locked?: boolean;
  suggestedType?: ProjectType;
  onChange: (t: ProjectType) => void;
  onUnlock?: () => void;
}

export default function TypeChooser({
  type,
  unsure,
  top2,
  locked,
  suggestedType,
  onChange,
  onUnlock,
}: Props) {
  const selectId = useId();
  const [dismissedSuggestion, setDismissedSuggestion] = useState(false);

  return (
    <div className="type-chooser">
      <label className="type-label" htmlFor={selectId}>
        <span>Project type</span>
        <select
          id={selectId}
          className="pill-select"
          value={type}
          onChange={(e) => {
            setDismissedSuggestion(false);
            onChange(e.target.value as ProjectType);
          }}
        >
          {Object.keys(MAPS).map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>

      {locked && (
        <span className="lock-pill" title="Project type manually locked">
          <span aria-hidden="true">🔒</span>
          <span>Locked</span>
          {onUnlock && (
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '1px 5px', fontSize: '11px' }}
              onClick={onUnlock}
            >
              Auto-detect
            </button>
          )}
        </span>
      )}

      {unsure && !locked && (
        <p className="banner-pill" role="alert">
          <span>Close match — confirm type:</span>
          {top2.map((t) => (
            <button key={t} type="button" onClick={() => onChange(t)}>
              {t}
            </button>
          ))}
        </p>
      )}

      {locked && suggestedType && suggestedType !== type && !dismissedSuggestion && (
        <p className="banner-pill" role="status">
          <span>
            Detected <strong>{suggestedType}</strong> — Switch?
          </span>
          <button
            type="button"
            onClick={() => {
              setDismissedSuggestion(false);
              onChange(suggestedType);
            }}
          >
            Switch
          </button>
          <button
            type="button"
            className="btn-ghost"
            aria-label="Dismiss suggestion"
            onClick={() => setDismissedSuggestion(true)}
          >
            ×
          </button>
        </p>
      )}
    </div>
  );
}
