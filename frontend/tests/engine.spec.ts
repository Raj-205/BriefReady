import { describe, expect, it } from 'vitest';
import {
  ALL_SCHEMAS,
  PRIORITY_WEIGHTS,
  runBriefMapEngine,
} from '../src/engine';
import { analyze } from '../src/features/analyze';
import { briefMarkdown } from '../src/utils/export';

const BAKERY_PROMPT =
  'Build a modern website quickly for my bakery. It should have a menu page and a contact form. I will send the photos and text. Launch before Diwali.';

describe('BriefMap Decision Engine', () => {
  it('defines 12 to 15 slots for every project type decision map including generic fallback', () => {
    expect(ALL_SCHEMAS.length).toBe(6);
    for (const schema of ALL_SCHEMAS) {
      expect(schema.slots.length).toBeGreaterThanOrEqual(12);
      expect(schema.slots.length).toBeLessThanOrEqual(15);
      for (const slot of schema.slots) {
        expect(slot.question.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('returns 0% readiness and marks all slots missing for empty or whitespace input', () => {
    for (const input of ['', '   \n\t  ']) {
      const result = runBriefMapEngine(input);
      expect(result.classification.selectedTypeId).toBe('generic');
      expect(result.readinessScore).toBe(0);
      expect(result.slots.length).toBeGreaterThanOrEqual(12);
      expect(result.slots.every((s) => s.status === 'missing')).toBe(true);
      expect(result.slots.every((s) => s.briefValue === 'To be confirmed')).toBe(
        true
      );
      expect(analyze(input).score).toBe(0);
    }
  });

  it('evaluates the bakery worked example accurately', () => {
    const result = runBriefMapEngine(BAKERY_PROMPT);

    expect(result.classification.selectedTypeId).toBe('website');
    expect(result.classification.isCloseMargin).toBe(false);

    const byId = Object.fromEntries(result.slots.map((s) => [s.id, s]));

    // Confirmed slots
    expect(byId.purpose.status).toBe('confirmed');
    expect(byId.page_list.status).toBe('confirmed');
    expect(byId.page_list.quote?.text).toBe('menu page');
    expect(byId.features.status).toBe('confirmed');
    expect(byId.features.quote?.text).toBe('contact form');
    expect(byId.content_owner.status).toBe('confirmed');
    expect(byId.content_owner.quote?.text).toContain('I will send');

    // Unclear slots
    expect(byId.style_refs.status).toBe('unclear');
    expect(byId.style_refs.quote?.text).toBe('modern');
    expect(byId.timeline.status).toBe('unclear');
    expect(byId.timeline.quote?.text).toBe('quickly');
    expect(byId.deadline.status).toBe('unclear');
    expect(byId.deadline.quote?.text).toBe('Launch before Diwali');

    // Missing slots with "To be confirmed"
    for (const missingId of ['domain_hosting', 'approval', 'form_routing', 'budget']) {
      expect(byId[missingId].status).toBe('missing');
      expect(byId[missingId].briefValue).toBe('To be confirmed');
    }

    // Open blockers & blocker-first question ordering
    expect(result.openBlockers.map((b) => b.id)).toEqual(['deadline', 'approval']);
    expect(result.questions.length).toBeGreaterThan(0);

    const weights = result.questions.map((q) => PRIORITY_WEIGHTS[q.priority]);
    for (let i = 1; i < weights.length; i++) {
      expect(weights[i]).toBeLessThanOrEqual(weights[i - 1]);
    }
    expect(result.questions[0].priority).toBe('blocker');
  });

  it('enforces exact quote substring integrity for all confirmed and unclear slots', () => {
    const samples: Array<[string, string | undefined]> = [
      [BAKERY_PROMPT, undefined],
      [
        'Build a mobile app for Android and iOS with 6 screens, user login, and online payments. Approved by Priya. Budget ₹50,000. Launch by 20 November.',
        undefined,
      ],
      [
        'Create a modern logo and brand guidelines for packaging in SVG and PNG with 3 revisions. Exclusive rights.',
        undefined,
      ],
      [
        'Edit a 30 sec promo video reel for Instagram 9:16 with English subtitles and Hindi voiceover from our footage.',
        undefined,
      ],
      [
        'Set up an n8n automation every day from Google Sheet to CRM with 500 records.',
        undefined,
      ],
      ['Need something nice soon', 'generic'],
    ];

    for (const [text, override] of samples) {
      const result = runBriefMapEngine(text, override);
      for (const slot of result.slots) {
        if (slot.status === 'confirmed' || slot.status === 'unclear') {
          expect(slot.quote).toBeDefined();
          const q = slot.quote!;
          expect(q.text.length).toBeGreaterThan(0);
          expect(text.slice(q.start, q.end)).toBe(q.text);
        } else {
          expect(slot.quote).toBeUndefined();
        }
      }
    }
  });

  it('supports manual project type overrides and flags close margins', () => {
    const mixed = 'I need a website and a logo';
    const autoResult = runBriefMapEngine(mixed);
    expect(autoResult.classification.isCloseMargin).toBe(true);
    expect(analyze(mixed).needsUserChoice).toBe(true);

    const overridden = runBriefMapEngine(mixed, 'video');
    expect(overridden.classification.selectedTypeId).toBe('video');
    expect(overridden.slots.some((s) => s.id === 'duration')).toBe(true);

    const bakeryAsMobile = runBriefMapEngine(BAKERY_PROMPT, 'mobile-app');
    const bakeryAsWebsite = runBriefMapEngine(BAKERY_PROMPT);
    expect(bakeryAsMobile.classification.selectedTypeId).toBe('mobile-app');
    expect(bakeryAsMobile.slots.some((s) => s.id === 'platforms')).toBe(true);
    expect(bakeryAsMobile.readinessScore).not.toBe(bakeryAsWebsite.readinessScore);
  });

  it('classifies non-website prompts accurately and loads their decision maps', () => {
    const mobile = runBriefMapEngine(
      'Build an app for Android and iOS with a login screen and order tracking, budget $3,000.'
    );
    expect(mobile.classification.selectedTypeId).toBe('mobile-app');
    expect(mobile.slots.find((s) => s.id === 'platforms')?.status).toBe('confirmed');
    expect(mobile.slots.find((s) => s.id === 'screens')?.status).toBe('confirmed');
    expect(mobile.slots.find((s) => s.id === 'budget')?.status).toBe('confirmed');

    const video = runBriefMapEngine(
      'Make a 30 sec promo video reel for Instagram 9:16 with English subtitles.'
    );
    expect(video.classification.selectedTypeId).toBe('video');
    expect(video.slots.find((s) => s.id === 'kind')?.status).toBe('confirmed');
    expect(video.slots.find((s) => s.id === 'duration')?.status).toBe('confirmed');
    expect(video.slots.find((s) => s.id === 'platform')?.status).toBe('confirmed');
    expect(video.slots.find((s) => s.id === 'subtitles')?.status).toBe('confirmed');
  });

  it('preserves adapter briefMarkdown formatting and user edits', () => {
    const uiResult = analyze(BAKERY_PROMPT);
    const md = briefMarkdown(uiResult.slots, {
      domain_hosting: 'Client owns examplebakery.in on Cloudflare',
    });

    expect(md).toContain('## Domain & Hosting\nClient owns examplebakery.in on Cloudflare');
    expect(md).toContain('## Exact Launch Date\nTo be confirmed');
    expect(md).toContain('## Page List & Total Count\nmenu page');
  });
});
