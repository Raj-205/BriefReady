import { useEffect, useRef, useState } from 'react';
import { download, questionsText } from '../../utils/export';

function legacyCopy(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

type CopyKey = 'brief' | 'questions' | 'whatsapp';

export default function ExportBar({
  markdown,
  questions,
  whatsappText,
}: {
  markdown: string;
  questions: string[];
  whatsappText?: string;
}) {
  const [copiedKey, setCopiedKey] = useState<CopyKey | null>(null);
  const [errorNote, setErrorNote] = useState('');
  const timerRef = useRef<number>();

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copy = async (value: string, key: CopyKey) => {
    setErrorNote('');
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      ok = legacyCopy(value);
    }

    if (ok) {
      setCopiedKey(key);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopiedKey(null), 2000);
    } else {
      setErrorNote('Copy unavailable in this frame — use Download .md.');
    }
  };

  return (
    <div className="actions">
      <button
        type="button"
        className={copiedKey === 'brief' ? 'btn-copied' : undefined}
        onClick={() => copy(markdown, 'brief')}
      >
        {copiedKey === 'brief' ? '✓ Copied' : 'Copy brief'}
      </button>

      <button
        type="button"
        className={copiedKey === 'questions' ? 'btn-copied' : undefined}
        disabled={!questions.length}
        onClick={() => copy(questionsText(questions), 'questions')}
      >
        {copiedKey === 'questions' ? '✓ Copied' : 'Copy questions'}
      </button>

      <button
        type="button"
        className={copiedKey === 'whatsapp' ? 'btn-copied' : 'primary'}
        disabled={!questions.length}
        onClick={() =>
          copy(whatsappText ?? questionsText(questions), 'whatsapp')
        }
      >
        {copiedKey === 'whatsapp' ? '✓ Copied' : 'Copy for WhatsApp'}
      </button>

      <button
        type="button"
        onClick={() =>
          download(
            'brief.md',
            `${markdown}\n\n## Open questions\n${questionsText(questions)}\n`
          )
        }
      >
        Download .md
      </button>

      <button type="button" onClick={() => window.print()}>
        Print
      </button>

      <span className="visually-hidden" role="status" aria-live="polite">
        {copiedKey ? `${copiedKey} copied to clipboard` : errorNote}
      </span>
      {errorNote && (
        <span className="muted" style={{ fontSize: '12px' }} role="status">
          {errorNote}
        </span>
      )}
    </div>
  );
}
