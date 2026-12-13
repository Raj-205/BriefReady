import { useEffect, useRef } from 'react';
import type { MatchedSlot } from '../../../../shared/types';

export default function OriginalRequest({ text, slots, active }: { text: string; slots: MatchedSlot[]; active?: string }) {
  const box = useRef<HTMLParagraphElement>(null);
  useEffect(() => { box.current?.querySelector('.active')?.scrollIntoView({ block: 'nearest' }); }, [active]);
  // Har quote ki boundary par text kaato, taaki overlap bhi sahi dikhe.
  const cuts = [...new Set([0, text.length, ...slots.flatMap(s => s.quote ? [s.quote.start, s.quote.end] : [])])]
    .sort((a, b) => a - b);
  return (
    <p className="request" ref={box}>
      {cuts.slice(0, -1).map((start, i) => {
        const part = text.slice(start, cuts[i + 1]);
        const hits = slots.filter(s => s.quote && s.quote.start <= start && s.quote.end >= cuts[i + 1]);
        if (!hits.length) return part;
        const status = hits.some(s => s.status === 'Unclear') ? 'Unclear' : 'Confirmed';
        return <mark key={start} className={`${status} ${hits.some(s => s.id === active) ? 'active' : ''}`}
          title={hits.map(s => `${s.label}: ${s.status}`).join(', ')}>{part}</mark>;
      })}
    </p>
  );
}
