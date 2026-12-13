import type { ProjectType, Slot } from '../../../shared/types';
import { KEYWORDS } from '../../../shared/constants/keywords';
import { MAPS } from '../../../shared/schemas';
import type { DecisionMapSchema, Priority, SlotDefinition } from './types';

const TYPE_LABELS: Record<ProjectType, string> = {
  website: 'Website',
  'mobile-app': 'Mobile App',
  'logo-branding': 'Logo & Branding',
  video: 'Video',
  'automation-data': 'Automation & Data',
  generic: 'Other / Generic',
};

const TYPE_ALIASES: Record<string, ProjectType> = {
  other: 'generic',
  mobile_app: 'mobile-app',
  logo_branding: 'logo-branding',
  automation_data: 'automation-data',
};

function toEnginePriority(priority: Slot['priority']): Priority {
  switch (priority) {
    case 'Blocker':
      return 'blocker';
    case 'Important':
      return 'important';
    case 'Nice':
      return 'nice';
  }
}

function toSlotDefinition(slot: Slot): SlotDefinition {
  return {
    id: slot.id,
    label: slot.label,
    priority: toEnginePriority(slot.priority),
    briefKey: slot.briefKey ?? slot.label,
    patterns: slot.patterns,
    vagueTriggers: slot.vague,
    question: slot.question,
  };
}

export function normalizeTypeId(typeId: string): ProjectType {
  const lowered = typeId.trim().toLowerCase();
  const aliased = TYPE_ALIASES[lowered] ?? lowered;
  return aliased in MAPS ? (aliased as ProjectType) : 'generic';
}

export const ALL_SCHEMAS: DecisionMapSchema[] = (
  Object.entries(MAPS) as [ProjectType, Slot[]][]
).map(([typeId, slots]) => ({
  typeId,
  typeLabel: TYPE_LABELS[typeId],
  typeKeywords: KEYWORDS[typeId] ?? {},
  slots: slots.map(toSlotDefinition),
}));

export function getSchemaById(typeId: string): DecisionMapSchema {
  const normalized = normalizeTypeId(typeId);
  return (
    ALL_SCHEMAS.find((schema) => schema.typeId === normalized) ??
    ALL_SCHEMAS[ALL_SCHEMAS.length - 1]
  );
}
