import type { MatchedSlot } from '../../../../shared/types';

interface Props {
  slots: MatchedSlot[];
  ticks: Record<string, boolean>;
  onTick: (id: string, v: boolean) => void;
}

export default function Checklist({ slots, ticks, onTick }: Props) {
  const rows = slots.filter(
    (s) => s.status === 'Confirmed' || s.priority === 'Blocker'
  );
  return (
    <ul className="checks">
      {rows.map((s) => (
        <li key={s.id}>
          <label>
            <input
              type="checkbox"
              checked={!!ticks[s.id]}
              onChange={(e) => onTick(s.id, e.target.checked)}
            />
            <span>
              {s.status === 'Confirmed'
                ? `${s.label}: ${s.briefValue ?? s.quote?.text ?? ''}`
                : `Decide: ${s.label}`}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
