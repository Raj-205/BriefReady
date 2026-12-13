export type Priority = 'blocker' | 'important' | 'nice';
export type SlotStatus = 'confirmed' | 'unclear' | 'missing';

export interface TextQuote {
  text: string;
  start: number;
  end: number;
}

export interface SlotDefinition {
  id: string;
  label: string;
  priority: Priority;
  briefKey: string;
  patterns: string[];
  vagueTriggers: string[];
  question: string;
}

export interface DecisionMapSchema {
  typeId: string;
  typeLabel: string;
  typeKeywords: Record<string, number>;
  slots: SlotDefinition[];
}

export interface EvaluatedSlot {
  id: string;
  label: string;
  priority: Priority;
  briefKey: string;
  status: SlotStatus;
  quote?: TextQuote;
  briefValue: string;
  question?: string;
}

export interface RankedType {
  typeId: string;
  typeLabel: string;
  score: number;
}

export interface ClassificationResult {
  selectedTypeId: string;
  rankedTypes: RankedType[];
  isCloseMargin: boolean;
}

export interface PrioritizedQuestion {
  slotId: string;
  slotLabel: string;
  priority: Priority;
  status: Exclude<SlotStatus, 'confirmed'>;
  question: string;
}

export interface EngineResult {
  classification: ClassificationResult;
  slots: EvaluatedSlot[];
  readinessScore: number;
  openBlockers: EvaluatedSlot[];
  questions: PrioritizedQuestion[];
}
