import type { CSSProperties } from 'react';
import type { MatchedSlot } from '../../../../shared/types';

export const TBC = 'To be confirmed';

const MONO_SLOT_IDS = new Set(['budget', 'deadline', 'timeline', 'volume']);

interface Props {
  slots: MatchedSlot[];
  edits: Record<string, string>;
  onEdit: (id: string, v: string) => void;
}

export default function BriefPanel({ slots, edits, onEdit }: Props) {
  return (
    <>
      {slots.map((s, idx) => {
        const value =
          edits[s.id] ?? (s.status === 'Confirmed' ? (s.briefValue ?? s.quote?.text ?? TBC) : TBC);
        const isMono = MONO_SLOT_IDS.has(s.id);
        return (
          <label
            key={s.id}
            className="field"
            style={{ '--stagger-index': idx } as CSSProperties}
          >
            <span className="field-label">
              <span>
                {s.label}
                {s.id in edits && <small className="muted"> (edited)</small>}
              </span>
              <span className={`status-pill ${s.status}`}>{s.status}</span>
            </span>
            <textarea
              rows={1}
              className={`field-input ${isMono ? 'is-mono' : ''}`}
              value={value}
              onChange={(e) => onEdit(s.id, e.target.value)}
            />
          </label>
        );
      })}
    </>
  );
}
