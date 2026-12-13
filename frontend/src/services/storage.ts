import type { ProjectType } from '../../../shared/types';
import type { QuestionLanguage } from '../engine';

export interface Draft {
  text: string;
  submitted: string;
  override?: ProjectType;
  isTypeManuallyLocked?: boolean;
  questionLang?: QuestionLanguage;
  edits: Record<string, string>;
  ticks: Record<string, boolean>;
  promoted?: Record<string, string>;
  excludedQuestions?: Record<string, boolean>;
  updatedAt?: number;
}

const KEY = 'briefready:draft:v1';
export const DRAFT_EVENT = 'briefready:draft-updated';

export const EMPTY: Draft = {
  text: '',
  submitted: '',
  isTypeManuallyLocked: false,
  questionLang: 'en',
  edits: {},
  ticks: {},
  promoted: {},
  excludedQuestions: {},
};

export function loadDraft(): Draft {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return EMPTY;
  }
}

export function saveDraft(d: Draft) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
    window.dispatchEvent(new Event(DRAFT_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(DRAFT_EVENT));
  } catch {
    /* storage unavailable */
  }
}
