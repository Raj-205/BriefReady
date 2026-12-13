import type {
  MatchedSlot,
  Priority as SharedPriority,
  ProjectType,
  Slot,
  SlotStatus as SharedSlotStatus,
} from '../../../shared/types';
import {
  ALL_SCHEMAS,
  calculateReadinessScore,
  classifyProjectType,
  getOpenBlockers,
  getSchemaById,
  localizeQuestion,
  matchDecisionSlots,
  rankClientQuestions,
  runBriefMapEngine,
  type EvaluatedSlot,
  type Priority as EnginePriority,
  type QuestionLanguage,
  type SlotStatus as EngineSlotStatus,
} from '../engine';

const PRIORITY_MAP: Record<EnginePriority, SharedPriority> = {
  blocker: 'Blocker',
  important: 'Important',
  nice: 'Nice',
};

const SHARED_TO_ENGINE_PRIORITY: Record<SharedPriority, EnginePriority> = {
  Blocker: 'blocker',
  Important: 'important',
  Nice: 'nice',
};

const STATUS_MAP: Record<EngineSlotStatus, SharedSlotStatus> = {
  confirmed: 'Confirmed',
  unclear: 'Unclear',
  missing: 'Missing',
};

const SHARED_TO_ENGINE_STATUS: Record<SharedSlotStatus, EngineSlotStatus> = {
  Confirmed: 'confirmed',
  Unclear: 'unclear',
  Missing: 'missing',
};

function toMatchedSlot(evaluated: EvaluatedSlot, sourceSlot?: Slot): MatchedSlot {
  return {
    id: evaluated.id,
    label: evaluated.label,
    priority: PRIORITY_MAP[evaluated.priority],
    briefKey: evaluated.briefKey,
    patterns: sourceSlot?.patterns ?? [],
    vague: sourceSlot?.vague ?? [],
    question: evaluated.question ?? sourceSlot?.question ?? '',
    status: STATUS_MAP[evaluated.status],
    quote: evaluated.quote,
    briefValue: evaluated.briefValue,
  };
}

export function classify(text: string) {
  const result = classifyProjectType(text, ALL_SCHEMAS);
  const topScore = result.rankedTypes[0]?.score ?? 0;
  return {
    type: result.selectedTypeId as ProjectType,
    needsUserChoice: topScore === 0 || result.isCloseMargin,
    top2: result.rankedTypes.slice(0, 2).map((item) => item.typeId as ProjectType),
    isCloseMargin: result.isCloseMargin,
    rankedTypes: result.rankedTypes,
  };
}

export function match(text: string, map: Slot[]): MatchedSlot[] {
  const evaluated = matchDecisionSlots(text, {
    typeId: 'custom',
    typeLabel: 'Custom',
    typeKeywords: {},
    slots: map.map((slot) => ({
      id: slot.id,
      label: slot.label,
      priority: SHARED_TO_ENGINE_PRIORITY[slot.priority],
      briefKey: slot.briefKey ?? slot.label,
      patterns: slot.patterns,
      vagueTriggers: slot.vague,
      question: slot.question,
    })),
  });

  return evaluated.map((item, idx) => toMatchedSlot(item, map[idx]));
}

export function score(slots: MatchedSlot[]): number {
  return calculateReadinessScore(
    slots.map((slot) => ({
      id: slot.id,
      label: slot.label,
      priority: SHARED_TO_ENGINE_PRIORITY[slot.priority],
      briefKey: slot.briefKey ?? slot.label,
      status: SHARED_TO_ENGINE_STATUS[slot.status],
      quote: slot.quote,
      briefValue: slot.briefValue ?? '',
      question: slot.question,
    }))
  );
}

export function analyze(
  text: string,
  override?: ProjectType,
  questionLang: QuestionLanguage = 'en',
  promoted?: Record<string, string>
) {
  const engineResult = runBriefMapEngine(text, override);
  const autoClassification = override
    ? classifyProjectType(text, ALL_SCHEMAS)
    : engineResult.classification;
  const activeSchema = getSchemaById(engineResult.classification.selectedTypeId);
  const topScore = autoClassification.rankedTypes[0]?.score ?? 0;

  const effectiveEvaluated: EvaluatedSlot[] = engineResult.slots.map((slot) => {
    const manual = promoted?.[slot.id]?.trim();
    if (manual) {
      return {
        ...slot,
        status: 'confirmed',
        briefValue: manual,
        question: undefined,
      };
    }
    return slot;
  });

  const readinessScore = calculateReadinessScore(effectiveEvaluated);
  const openBlockers = getOpenBlockers(effectiveEvaluated);
  const prioritizedQuestions = rankClientQuestions(effectiveEvaluated);

  const slots: MatchedSlot[] = effectiveEvaluated.map((slot) =>
    toMatchedSlot(slot, {
      id: slot.id,
      label: slot.label,
      priority: PRIORITY_MAP[slot.priority],
      briefKey: slot.briefKey,
      patterns:
        activeSchema.slots.find((s) => s.id === slot.id)?.patterns ?? [],
      vague:
        activeSchema.slots.find((s) => s.id === slot.id)?.vagueTriggers ?? [],
      question: slot.question ?? '',
    })
  );

  const questionItems = prioritizedQuestions.map((q) => ({
    slotId: q.slotId,
    slotLabel: q.slotLabel,
    priority: PRIORITY_MAP[q.priority],
    status: q.status === 'unclear' ? ('Unclear' as const) : ('Missing' as const),
    text: localizeQuestion(q, questionLang),
  }));

  return {
    type: engineResult.classification.selectedTypeId as ProjectType,
    detectedType: autoClassification.selectedTypeId as ProjectType,
    detectedScore: topScore,
    needsUserChoice:
      !override && (topScore === 0 || engineResult.classification.isCloseMargin),
    top2: engineResult.classification.rankedTypes
      .slice(0, 2)
      .map((item) => item.typeId as ProjectType),
    isCloseMargin: engineResult.classification.isCloseMargin,
    rankedTypes: engineResult.classification.rankedTypes,
    slots,
    score: readinessScore,
    openBlockers: openBlockers.map((b) => toMatchedSlot(b)),
    questions: questionItems.map((q) => q.text),
    questionItems,
    prioritizedQuestions,
  };
}
