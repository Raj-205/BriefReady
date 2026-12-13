import type { MatchedSlot } from '../../../shared/types';

const TBC = 'To be confirmed';

export function briefMarkdown(slots: MatchedSlot[], edits: Record<string, string>) {
  return (
    '# Project brief\n\n' +
    slots
      .map(
        (s) =>
          `## ${s.label}\n${
            edits[s.id] ??
            (s.status === 'Confirmed' ? (s.briefValue ?? s.quote?.text ?? TBC) : TBC)
          }`
      )
      .join('\n\n')
  );
}

export const questionsText = (questions: string[]) =>
  questions.map((q, i) => `${i + 1}. ${q}`).join('\n');

export function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
