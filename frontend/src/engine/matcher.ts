import type { DecisionMapSchema, EvaluatedSlot, TextQuote } from './types';

export const TBC_VALUE = 'To be confirmed';

const REGEX_META_RE = /[\\()[\].*+?|^$]/;
const TOKEN_CHAR_RE = /[A-Za-z0-9_]/;
const TRAILING_PUNCT_RE = /[.,;:!?\s]+$/;
const TRAILING_CONNECTOR_RE = /,\s*(?:target|budget|timeline|launch|deadline)\b.*$/i;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function balanceParentheses(rawText: string, start: number, end: number): [number, number] {
  const slice = rawText.slice(start, end);
  let openCount = 0;
  for (const ch of slice) {
    if (ch === '(') openCount++;
    else if (ch === ')') openCount--;
  }

  // If an opening '(' is unclosed inside the match, try extending to the closing ')' on the same line
  if (openCount > 0) {
    const searchLimit = Math.min(rawText.length, end + 120);
    let cursor = end;
    let remaining = openCount;
    while (cursor < searchLimit && remaining > 0) {
      const ch = rawText[cursor];
      if (ch === '\n') break;
      if (ch === '(') remaining++;
      else if (ch === ')') remaining--;
      cursor++;
    }
    if (remaining === 0) {
      return [start, cursor];
    }
    // Otherwise trim back before the unclosed '('
    const lastOpen = slice.lastIndexOf('(');
    if (lastOpen > 0) {
      return [start, start + lastOpen];
    }
  }

  // Strip trailing unbalanced ')'
  if (openCount < 0) {
    let adjustedEnd = end;
    let deficit = -openCount;
    while (adjustedEnd > start && deficit > 0 && rawText[adjustedEnd - 1] === ')') {
      adjustedEnd--;
      deficit--;
    }
    return [start, adjustedEnd];
  }

  return [start, end];
}

function expandTokenBoundaries(rawText: string, start: number, end: number): [number, number] {
  let s = start;
  let e = end;

  // Never start mid-word or mid-comma-formatted-number (e.g. "000" in "~10,000")
  while (s > 0) {
    const prev = rawText[s - 1];
    const curr = rawText[s];
    if (TOKEN_CHAR_RE.test(curr) && TOKEN_CHAR_RE.test(prev)) {
      s--;
    } else if (
      /\d/.test(curr) &&
      (prev === ',' || prev === '.') &&
      s >= 2 &&
      /\d/.test(rawText[s - 2])
    ) {
      s -= 2;
    } else if (/\d/.test(curr) && prev === '~') {
      s--;
    } else {
      break;
    }
  }

  // Never end mid-word (e.g. "Dash" in "Dashboard")
  while (e < rawText.length && e > s) {
    const prev = rawText[e - 1];
    const next = rawText[e];
    if (TOKEN_CHAR_RE.test(prev) && TOKEN_CHAR_RE.test(next)) {
      e++;
    } else if (
      /\d/.test(prev) &&
      (next === ',' || next === '.') &&
      e + 1 < rawText.length &&
      /\d/.test(rawText[e + 1])
    ) {
      e++;
    } else {
      break;
    }
  }

  return [s, e];
}

function normalizeSpan(
  rawText: string,
  rawStart: number,
  rawEnd: number,
  stripTrailingConnector = false
): TextQuote | undefined {
  let start = rawStart;
  let end = rawEnd;

  [start, end] = expandTokenBoundaries(rawText, start, end);
  [start, end] = balanceParentheses(rawText, start, end);

  // Trim leading whitespace
  while (start < end && /\s/.test(rawText[start])) {
    start++;
  }

  // Trim trailing whitespace and dangling punctuation (.,;:!?)
  let slice = rawText.slice(start, end);
  const trailingMatch = TRAILING_PUNCT_RE.exec(slice);
  if (trailingMatch) {
    end -= trailingMatch[0].length;
    slice = rawText.slice(start, end);
  }

  if (stripTrailingConnector) {
    const connectorMatch = TRAILING_CONNECTOR_RE.exec(slice);
    if (connectorMatch && connectorMatch.index > 0) {
      end = start + connectorMatch.index;
      slice = rawText.slice(start, end);
    }
  }

  // Re-check balanced trailing ')' after stripping
  if (slice.endsWith(')') && !slice.includes('(')) {
    end--;
    slice = rawText.slice(start, end);
  }

  if (!slice || start >= end) return undefined;

  return {
    text: slice,
    start,
    end,
  };
}

function extractQuote(
  rawText: string,
  pattern: string,
  stripTrailingConnector = false
): TextQuote | undefined {
  try {
    const regex = new RegExp(pattern, 'i');
    const match = regex.exec(rawText);
    if (!match || match.index === undefined) return undefined;

    return normalizeSpan(
      rawText,
      match.index,
      match.index + match[0].length,
      stripTrailingConnector
    );
  } catch {
    return undefined;
  }
}

function triggerToPattern(trigger: string): string {
  return REGEX_META_RE.test(trigger) ? trigger : `\\b${escapeRegex(trigger)}\\b`;
}

function buildUnclearQuestion(slotId: string, quoteText: string, fallbackQuestion: string): string {
  if (slotId === 'deadline') {
    return `You mentioned "${quoteText}" — what exact calendar date do you need this delivered?`;
  }
  if (slotId === 'timeline') {
    return `You mentioned "${quoteText}" — what specific review milestones and target dates do you expect?`;
  }
  if (slotId === 'budget') {
    return `You mentioned "${quoteText}" — what is your target budget range for this project?`;
  }
  return fallbackQuestion;
}

export function matchDecisionSlots(
  rawText: string,
  schema: DecisionMapSchema
): EvaluatedSlot[] {
  const hasInput = rawText.trim().length > 0;

  return schema.slots.map((slot) => {
    if (!hasInput) {
      return {
        id: slot.id,
        label: slot.label,
        priority: slot.priority,
        briefKey: slot.briefKey,
        status: 'missing',
        briefValue: TBC_VALUE,
        question: slot.question,
      };
    }

    const stripConnectors = slot.id === 'purpose' || slot.id === 'deliverable';

    // Pass 1: Concrete patterns -> confirmed
    for (const pattern of slot.patterns) {
      const quote = extractQuote(rawText, pattern, stripConnectors);
      if (quote && quote.text.length > 0) {
        return {
          id: slot.id,
          label: slot.label,
          priority: slot.priority,
          briefKey: slot.briefKey,
          status: 'confirmed',
          quote,
          briefValue: quote.text,
        };
      }
    }

    // Pass 2: Vague triggers -> unclear
    for (const trigger of slot.vagueTriggers) {
      const quote = extractQuote(rawText, triggerToPattern(trigger), stripConnectors);
      if (quote && quote.text.length > 0) {
        return {
          id: slot.id,
          label: slot.label,
          priority: slot.priority,
          briefKey: slot.briefKey,
          status: 'unclear',
          quote,
          briefValue: `${TBC_VALUE} (client wrote: "${quote.text}")`,
          question: buildUnclearQuestion(slot.id, quote.text, slot.question),
        };
      }
    }

    // Pass 3: Unmatched -> missing
    return {
      id: slot.id,
      label: slot.label,
      priority: slot.priority,
      briefKey: slot.briefKey,
      status: 'missing',
      briefValue: TBC_VALUE,
      question: slot.question,
    };
  });
}
