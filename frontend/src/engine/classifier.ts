import type { ClassificationResult, DecisionMapSchema } from './types';
import { normalizeTypeId } from './schemas';

export const CLOSE_MARGIN_THRESHOLD = 2;
const MAX_KEYWORD_HITS = 3;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Strips non-deliverable usages of keywords that cause cross-type collisions:
 * 1. Hindi "logo" meaning "people" (e.g., "200 logo ke liye", "logo ko").
 * 2. Integration/usage phrases where "website" or "shopify" is a target/source, not the deliverable.
 */
function sanitizeContextForType(normalized: string, typeId: string): string {
  if (typeId === 'logo-branding') {
    return normalized
      .replace(
        /(?:\b\d+\s+|\b(?:kaafi|bahut|sab|saare|kuch|zyada|kam)\s+)\blogo\b/g,
        ' '
      )
      .replace(
        /\blogo\b(?=\s+(?:ke\s+liye|ke\s+lie|ka|ki|ke|ko|se|ne|me|mein|par)\b)/g,
        ' '
      );
  }

  if (typeId === 'website') {
    let adjusted = normalized.replace(
      /\b(?:used\s+on|on|for)\s+(?:the\s+)?website\b/g,
      ' '
    );
    if (
      /\b(?:automate|automation|automated|scraper|scraping|scrape|pipeline|etl|n8n|zapier|webhooks?|rebrand|rebranding|primary\s+logo)\b/.test(
        adjusted
      )
    ) {
      adjusted = adjusted
        .replace(/\bwebsite\s+form\b/g, ' ')
        .replace(/\bshopify\s+stores?\b/g, ' ');
    }
    return adjusted;
  }

  return normalized;
}

export function classifyProjectType(
  rawText: string,
  schemas: DecisionMapSchema[],
  manualOverrideTypeId?: string
): ClassificationResult {
  const normalized = rawText.trim().toLowerCase();

  const rankedTypes = schemas
    .map((schema) => {
      if (!normalized) {
        return { typeId: schema.typeId, typeLabel: schema.typeLabel, score: 0 };
      }

      const textForType = sanitizeContextForType(normalized, schema.typeId);
      let score = 0;

      for (const [keyword, weight] of Object.entries(schema.typeKeywords)) {
        const regex = new RegExp(`\\b${escapeRegex(keyword.toLowerCase())}\\b`, 'g');
        const matches = textForType.match(regex);
        if (matches) {
          score += Math.min(MAX_KEYWORD_HITS, matches.length) * weight;
        }
      }

      return {
        typeId: schema.typeId,
        typeLabel: schema.typeLabel,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);

  const first = rankedTypes[0];
  const second = rankedTypes[1];

  const isCloseMargin =
    Boolean(first && second) &&
    first.score > 0 &&
    first.score - second.score <= CLOSE_MARGIN_THRESHOLD;

  const selectedTypeId = manualOverrideTypeId
    ? normalizeTypeId(manualOverrideTypeId)
    : first && first.score > 0
      ? first.typeId
      : 'generic';

  return {
    selectedTypeId,
    rankedTypes,
    isCloseMargin,
  };
}
