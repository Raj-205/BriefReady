import { ALL_SCHEMAS, getSchemaById, normalizeTypeId } from './schemas';
import { classifyProjectType } from './classifier';
import { matchDecisionSlots, TBC_VALUE } from './matcher';
import {
  calculateReadinessScore,
  getOpenBlockers,
  PRIORITY_WEIGHTS,
  rankClientQuestions,
} from './scorer';
import {
  formatBriefMarkdown,
  formatQuestionsText,
  formatWhatsAppQuestions,
  localizeQuestion,
  type QuestionLanguage,
} from './exporter';
import type { EngineResult } from './types';

export function runBriefMapEngine(
  rawRequest: string,
  manualOverrideTypeId?: string
): EngineResult {
  const classification = classifyProjectType(
    rawRequest,
    ALL_SCHEMAS,
    manualOverrideTypeId
  );

  const activeSchema = getSchemaById(classification.selectedTypeId);
  const slots = matchDecisionSlots(rawRequest, activeSchema);
  const readinessScore = calculateReadinessScore(slots);
  const openBlockers = getOpenBlockers(slots);
  const questions = rankClientQuestions(slots);

  return {
    classification,
    slots,
    readinessScore,
    openBlockers,
    questions,
  };
}

export const runDecisionEngine = runBriefMapEngine;

export {
  ALL_SCHEMAS,
  getSchemaById,
  normalizeTypeId,
  classifyProjectType,
  matchDecisionSlots,
  TBC_VALUE,
  calculateReadinessScore,
  getOpenBlockers,
  PRIORITY_WEIGHTS,
  rankClientQuestions,
  formatBriefMarkdown,
  formatQuestionsText,
  formatWhatsAppQuestions,
  localizeQuestion,
};

export type { QuestionLanguage };

export * from './types';
