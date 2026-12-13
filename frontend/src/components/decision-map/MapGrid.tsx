import { useState, type CSSProperties } from 'react';
import type { MatchedSlot, SlotStatus } from '../../../../shared/types';

type FilterTab = 'All' | SlotStatus;

interface Props {
  slots: MatchedSlot[];
  active?: string;
  onSelect: (id: string) => void;
  onPromote?: (id: string, confirmedValue: string) => void;
}

export default function MapGrid({ slots, active, onSelect, onPromote }: Props) {
  const [filter, setFilter] = useState<FilterTab>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState('');

  const counts = {
    All: slots.length,
    Confirmed: slots.filter((s) => s.status === 'Confirmed').length,
    Unclear: slots.filter((s) => s.status === 'Unclear').length,
    Missing: slots.filter((s) => s.status === 'Missing').length,
  };

  const visible =
    filter === 'All' ? slots : slots.filter((s) => s.status === filter);

  const openPromote = (slot: MatchedSlot) => {
    setEditingId(slot.id);
    setDraftValue(slot.quote?.text ?? '');
  };

  const savePromote = (slotId: string) => {
    const trimmed = draftValue.trim();
    if (trimmed && onPromote) {
      onPromote(slotId, trimmed);
    }
    setEditingId(null);
    setDraftValue('');
  };

  return (
    <>
      <div className="filter-tabs" role="group" aria-label="Filter decision map">
        {(['All', 'Confirmed', 'Unclear', 'Missing'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            className="filter-tab"
            aria-pressed={filter === tab}
            onClick={() => setFilter(tab)}
          >
            {tab} <span className="mono">({counts[tab]})</span>
          </button>
        ))}
      </div>

      <div className="slot-list">
        {visible.map((s, idx) => {
          const isEditing = editingId === s.id;
          return (
            <div
              key={s.id}
              className={`slot-row ${active === s.id ? 'is-active' : ''}`}
              style={{ '--stagger-index': idx } as CSSProperties}
            >
              <button
                type="button"
                className="slot-row-trigger"
                aria-pressed={active === s.id}
                onClick={() => onSelect(s.id)}
              >
                <span className="slot-row-main">
                  <span className={`status-dot ${s.status}`} aria-hidden="true" />
                  <span className="slot-label">{s.label}</span>
                </span>
                <span className={`priority-tag ${s.priority}`}>
                  {s.priority}
                </span>
              </button>

              {s.quote && (
                <span className="slot-quote-pill">“{s.quote.text}”</span>
              )}

              {s.status === 'Confirmed' && !s.quote && s.briefValue && (
                <span className="slot-quote-pill">{s.briefValue}</span>
              )}

              {s.status === 'Unclear' && onPromote && !isEditing && (
                <button
                  type="button"
                  className="slot-promote-btn"
                  onClick={() => openPromote(s)}
                >
                  Confirm value inline
                </button>
              )}

              {isEditing && (
                <div className="slot-promote-box">
                  <input
                    type="text"
                    className="slot-promote-input"
                    aria-label={`Confirm value for ${s.label}`}
                    placeholder="Enter exact confirmed detail..."
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        savePromote(s.id);
                      } else if (e.key === 'Escape') {
                        setEditingId(null);
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="primary"
                    style={{ padding: '5px 10px', fontSize: '12px' }}
                    onClick={() => savePromote(s.id)}
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ padding: '5px 8px', fontSize: '12px' }}
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
