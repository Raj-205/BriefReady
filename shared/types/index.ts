export type ProjectType =
  | 'website'
  | 'mobile-app'
  | 'logo-branding'
  | 'video'
  | 'automation-data'
  | 'generic';

export type Priority = 'Blocker' | 'Important' | 'Nice';
export type SlotStatus = 'Confirmed' | 'Unclear' | 'Missing';

export interface Slot {
  id: string;
  label: string;
  priority: Priority;
  briefKey?: string;
  patterns: string[];
  vague: string[];
  question: string;
}

export interface Quote {
  text: string;
  start: number;
  end: number;
}

export interface MatchedSlot extends Slot {
  status: SlotStatus;
  quote?: Quote;
  briefValue?: string;
}
