import { describe, expect, it } from 'vitest';
import { runBriefMapEngine } from '../src/engine';
import { analyze } from '../src/features/analyze';

describe('Part 1 Production Bug Fixes', () => {
  it('1a. Detects ecommerce site with COD/UPI as website (not generic)', () => {
    const text =
      'bhai ek ecommerce site chahiye kapdo ki, cod aur upi payment chahiye';
    const result = runBriefMapEngine(text);
    expect(result.classification.selectedTypeId).toBe('website');
    expect(result.readinessScore).toBeGreaterThan(0);
    const byId = Object.fromEntries(result.slots.map((s) => [s.id, s]));
    expect(byId.purpose.status).toBe('confirmed');
    expect(byId.features.status).toBe('confirmed');
  });

  it('1b. Detects Webflow marketing site as website', () => {
    const text =
      'Build a 7-page marketing site on Webflow, HubSpot forms, launch Q3 2026.';
    const result = runBriefMapEngine(text);
    expect(result.classification.selectedTypeId).toBe('website');
    const byId = Object.fromEntries(result.slots.map((s) => [s.id, s]));
    expect(byId.purpose.status).toBe('confirmed');
    expect(byId.page_list.status).toBe('confirmed');
    expect(byId.form_routing.status).toBe('confirmed');
    expect(byId.deadline.status).toBe('unclear');
    expect(byId.deadline.quote?.text).toBe('Q3 2026');
  });

  it('1c. Detects Hinglish Excel row cleaning + duplicate removal as automation-data', () => {
    const text =
      'bhai 10,000+ excel rows clean karni hain aur duplicate hatane hain';
    const result = runBriefMapEngine(text);
    expect(result.classification.selectedTypeId).toBe('automation-data');
    const byId = Object.fromEntries(result.slots.map((s) => [s.id, s]));
    expect(byId.input.status).toBe('confirmed');
    expect(byId.volume.status).toBe('confirmed');
  });

  it('2a. Uses directional prepositions so "into Airtable" is Output, not Input, and captures CSV summary report', () => {
    const logOnly = runBriefMapEngine(
      'Automate pipeline to log into Airtable, and send CSV summary report'
    );
    const logSlots = Object.fromEntries(logOnly.slots.map((s) => [s.id, s]));
    expect(logSlots.input.status).toBe('missing');
    expect(logSlots.output.status).toBe('confirmed');
    expect(logSlots.output.quote?.text).toContain('log into Airtable');

    const text =
      'Sync orders from Shopify into Airtable, and send CSV summary report';
    const result = runBriefMapEngine(text);
    expect(result.classification.selectedTypeId).toBe('automation-data');
    const byId = Object.fromEntries(result.slots.map((s) => [s.id, s]));
    expect(byId.input.status).toBe('confirmed');
    expect(byId.input.quote?.text).toBe('from Shopify');
    expect(byId.output.status).toBe('confirmed');
    expect(byId.output.quote?.text).toContain('into Airtable');
  });

  it('2b. Routes "send error webhooks to Teams" to Error Handling instead of Trigger', () => {
    const text =
      'Daily 9 AM sync from Google Sheet to CRM, send error webhooks to Teams';
    const result = runBriefMapEngine(text);
    const byId = Object.fromEntries(result.slots.map((s) => [s.id, s]));
    expect(byId.errors.status).toBe('confirmed');
    expect(byId.errors.quote?.text).toContain('error webhooks to Teams');
    expect(byId.trigger.quote?.text).toBe('Daily 9 AM');
  });

  it('2c. Parses parenthesized (~8,000 SKUs/day) cleanly in Data Volume', () => {
    const text =
      'Python scraper for 5 Shopify stores (~8,000 SKUs/day) into PostgreSQL';
    const result = runBriefMapEngine(text);
    const byId = Object.fromEntries(result.slots.map((s) => [s.id, s]));
    expect(byId.volume.status).toBe('confirmed');
    expect(byId.volume.quote?.text).toBe('~8,000 SKUs/day');
  });

  it('3. Flags Q3 2026, 3 weeks, 2 din me, 2 months, and standalone jaldi as Unclear with quoted question', () => {
    const cases: Array<[string, string]> = [
      ['Need a website, Target Q3 2026', 'Target Q3 2026'],
      ['Need a website, timeline 3 weeks', 'timeline 3 weeks'],
      ['Need a website 2 din me', '2 din me'],
      ['Need a website, 2 months', '2 months'],
      ['Need a website jaldi', 'jaldi'],
    ];

    for (const [prompt, expectedQuote] of cases) {
      const result = runBriefMapEngine(prompt, 'website');
      const deadline = result.slots.find((s) => s.id === 'deadline')!;
      expect(deadline.status).toBe('unclear');
      expect(deadline.quote?.text).toBe(expectedQuote);
      expect(deadline.question).toBe(
        `You mentioned "${expectedQuote}" — what exact calendar date do you need this delivered?`
      );
    }
  });

  it('4a. Strips trailing ", target" from mobile app Deliverable span', () => {
    const text =
      'Build a cross-platform mobile app (iOS, Android) for fleet tracking, target launch Q3 2026';
    const result = runBriefMapEngine(text);
    expect(result.classification.selectedTypeId).toBe('mobile-app');
    const purpose = result.slots.find((s) => s.id === 'purpose')!;
    expect(purpose.status).toBe('confirmed');
    expect(purpose.quote?.text).toBe(
      'Build a cross-platform mobile app (iOS, Android) for fleet tracking'
    );
    expect(text.slice(purpose.quote!.start, purpose.quote!.end)).toBe(
      purpose.quote!.text
    );
  });

  it('4b. Does NOT false-positive Domain & Hosting on "online admission form"', () => {
    const text =
      'Build a school website with an online admission form and contact page.';
    const result = runBriefMapEngine(text);
    const byId = Object.fromEntries(result.slots.map((s) => [s.id, s]));
    expect(byId.features.status).toBe('confirmed');
    expect(byId.domain_hosting.status).toBe('missing');
  });

  it('4c. Preserves recurring billing cadence (/month) on budget', () => {
    const text = 'Need a SaaS website with ongoing maintenance, budget ₹1,20,000/month.';
    const result = runBriefMapEngine(text);
    const budget = result.slots.find((s) => s.id === 'budget')!;
    expect(budget.status).toBe('confirmed');
    expect(budget.quote?.text).toBe('₹1,20,000/month');
  });

  it('5. Interactive slot promotion recalculates score and blockers live', () => {
    const text = 'Build a modern website quickly for my bakery.';
    const base = analyze(text);
    const promoted = analyze(text, undefined, 'en', {
      style_refs: 'Stripe Docs minimal aesthetic',
      deadline: '2026-11-10',
    });
    expect(promoted.score).toBeGreaterThan(base.score);
    expect(promoted.openBlockers.length).toBeLessThan(base.openBlockers.length);
  });
});
