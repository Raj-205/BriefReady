import { useState } from 'react';
import type { ProjectType } from '../../../../shared/types';

export default function AiSuggest({
  text,
  onType,
}: {
  text: string;
  onType: (t: ProjectType) => void;
}) {
  const [note, setNote] = useState('');
  const ask = async () => {
    if (
      !confirm(
        'This sends your request text to the optional backend AI classifier. Continue?'
      )
    )
      return;
    setNote('Checking…');
    try {
      const r = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (!r.ok) throw new Error();
      onType((await r.json()).type);
      setNote('AI suggestion applied.');
    } catch {
      setNote('AI unavailable. Select project type manually.');
    }
  };
  return (
    <p className="banner-pill">
      <button type="button" onClick={ask}>
        Ask AI for type
      </button>
      <span role="status">{note}</span>
    </p>
  );
}
