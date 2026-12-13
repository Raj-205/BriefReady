import type { EvaluatedSlot, PrioritizedQuestion, Priority } from './types';

export const PRIORITY_WEIGHTS: Record<Priority, number> = {
  blocker: 3,
  important: 2,
  nice: 1,
};

export function calculateReadinessScore(slots: EvaluatedSlot[]): number {
  const totalWeight = slots.reduce(
    (sum, slot) => sum + PRIORITY_WEIGHTS[slot.priority],
    0
  );

  if (totalWeight === 0) return 0;

  const confirmedWeight = slots
    .filter((slot) => slot.status === 'confirmed')
    .reduce((sum, slot) => sum + PRIORITY_WEIGHTS[slot.priority], 0);

  return Math.round((confirmedWeight / totalWeight) * 100);
}

export function getOpenBlockers(slots: EvaluatedSlot[]): EvaluatedSlot[] {
  return slots.filter(
    (slot) => slot.priority === 'blocker' && slot.status !== 'confirmed'
  );
}

export function rankClientQuestions(slots: EvaluatedSlot[]): PrioritizedQuestion[] {
  return slots
    .filter(
      (
        slot
      ): slot is EvaluatedSlot & {
        status: 'unclear' | 'missing';
        question: string;
      } => slot.status !== 'confirmed' && Boolean(slot.question)
    )
    .sort((a, b) => PRIORITY_WEIGHTS[b.priority] - PRIORITY_WEIGHTS[a.priority])
    .map((slot) => ({
      slotId: slot.id,
      slotLabel: slot.label,
      priority: slot.priority,
      status: slot.status,
      question: slot.question,
    }));
}
