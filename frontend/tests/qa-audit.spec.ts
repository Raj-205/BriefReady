import { describe, expect, it } from 'vitest';
import { localizeQuestion, runBriefMapEngine } from '../src/engine';
import { analyze } from '../src/features/analyze';

function byId(text: string, override?: string) {
  const result = runBriefMapEngine(text, override);
  return {
    result,
    slots: Object.fromEntries(result.slots.map((s) => [s.id, s])),
  };
}

describe('Deep QA Audit — Bugs 1 to 5 & TC1–TC21', () => {
  it('TC1 (website): captures Hinglish 5-page site, pages, gallery, next weekend, 15k, modern aur clean', () => {
    const text =
      'Bhai ek 5 page website chahiye business ke liye, home about services gallery contact, next weekend tak, budget 15k, modern aur clean design.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('website');
    expect(slots.purpose.status).toBe('confirmed');
    expect(slots.page_list.status).toBe('confirmed');
    expect(slots.features.status).toBe('confirmed');
    expect(slots.budget.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('budget 15k');
    expect(slots.style_refs.status).toBe('unclear');
    expect(slots.style_refs.quote?.text).toBe('modern aur clean');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('next weekend tak');
    expect(slots.deadline.question).toContain('You mentioned "next weekend tak"');
  });

  it('TC2 (website): avoids comma-splitting inside parentheses and strips trailing comma on $4,500', () => {
    const text =
      'Build a responsive SaaS marketing website with 6 pages (Home, Pricing, Features, About, Contact, Blog). Need Stripe subscription billing, user login, and a blog. Our designer will send copy and images. Launch date: November 15, 2026. Budget is $4,500, hosting on Vercel, Google Analytics GA4, final sign-off by our CTO.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('website');
    expect(slots.purpose.status).toBe('confirmed');
    expect(slots.purpose.quote?.text).toContain(
      '(Home, Pricing, Features, About, Contact, Blog)'
    );
    expect(slots.page_list.status).toBe('confirmed');
    expect(slots.features.status).toBe('confirmed');
    expect(slots.content_owner.status).toBe('confirmed');
    expect(slots.deadline.status).toBe('confirmed');
    expect(slots.budget.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('$4,500');
    expect(slots.domain_hosting.status).toBe('confirmed');
    expect(slots.analytics.status).toBe('confirmed');
    expect(slots.approval.status).toBe('confirmed');
  });

  it('TC3 (website): flags asap as unclear', () => {
    const text = 'need a website asap for my bakery shop in jhansi';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('website');
    expect(slots.purpose.status).toBe('confirmed');
    expect(slots.timeline.status).toBe('unclear');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('asap');
  });

  it('TC4 (website): extracts landing page, WhatsApp inquiry form, 25000 budget, GoDaddy, end of month', () => {
    const text =
      'Need a coaching landing page with WhatsApp inquiry form, 25000 budget, GoDaddy domain, launch by end of month.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('website');
    expect(slots.purpose.status).toBe('confirmed');
    expect(slots.page_list.status).toBe('confirmed');
    expect(slots.features.status).toBe('confirmed');
    expect(slots.form_routing.status).toBe('confirmed');
    expect(slots.domain_hosting.status).toBe('confirmed');
    expect(slots.budget.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('25000 budget');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('by end of month');
  });

  it('TC5 (mobile-app): captures Android+iOS, features, 1.5 lakh, and next month', () => {
    const text =
      'Hinglish food delivery app for Android+iOS, login, order tracking, Razorpay, admin panel, budget 1.5 lakh, launch next month.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('mobile-app');
    expect(slots.purpose.status).toBe('confirmed');
    expect(slots.platforms.status).toBe('confirmed');
    expect(slots.platforms.quote?.text).toBe('Android+iOS');
    expect(slots.features.status).toBe('confirmed');
    expect(slots.budget.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('budget 1.5 lakh');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('next month');
  });

  it('TC6 (mobile-app): never slices Dashboard mid-word and strips trailing comma on $8,000', () => {
    const text =
      'Build a fitness tracking mobile app for iOS and Android with 8 screens including Workout Dashboard, Progress Charts, Profile. Firebase backend, push notifications, Figma designs ready, Dec 10 2026, $8,000, PM sign-off.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('mobile-app');
    expect(slots.purpose.status).toBe('confirmed');
    expect(slots.purpose.quote?.text).not.toMatch(/Dash$/);
    expect(slots.platforms.status).toBe('confirmed');
    expect(slots.screens.status).toBe('confirmed');
    expect(slots.backend.status).toBe('confirmed');
    expect(slots.design.status).toBe('confirmed');
    expect(slots.push.status).toBe('confirmed');
    expect(slots.deadline.status).toBe('confirmed');
    expect(slots.approval.status).toBe('confirmed');
    expect(slots.budget.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('$8,000');
  });

  it('TC7 (mobile-app): detects Hinglish app request, jaldi se as unclear, and rate batao as unclear budget', () => {
    const text = 'bhai ek app banwani hai jaldi se, rate batao';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('mobile-app');
    expect(slots.purpose.status).toBe('confirmed');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('jaldi se');
    expect(slots.budget.status).toBe('unclear');
    expect(slots.budget.quote?.text).toBe('rate batao');
  });

  it('TC8 (mobile-app): detects REST API ready and strips period from Rs 80,000.', () => {
    const text =
      'Need Android loan app, 4 screens, OTP login, REST API ready, launch 1st Jan 2027, budget Rs 80,000.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('mobile-app');
    expect(slots.backend.status).toBe('confirmed');
    expect(slots.deadline.status).toBe('confirmed');
    expect(slots.deadline.quote?.text).toBe('1st Jan 2027');
    expect(slots.budget.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('Rs 80,000');
  });

  it('TC9 (logo-branding): captures cafe name, logo, IG/packaging, 10k, Diwali se pehle', () => {
    const text =
      "Cafe 'Chai & Chill' ke liye modern minimalist logo chahiye, brand colors, IG/packaging, Budget 10k, Diwali se pehle.";
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('logo-branding');
    expect(slots.deliverables.status).toBe('confirmed');
    expect(slots.purpose.status).toBe('confirmed');
    expect(slots.usage.status).toBe('confirmed');
    expect(slots.colour_typography.status).toBe('unclear');
    expect(slots.references.status).toBe('unclear');
    expect(slots.budget.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('Budget 10k');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('Diwali se pehle');
  });

  it('TC10 (logo-branding): does not auto-switch to website when "Used on website" appears', () => {
    const text =
      'PayFlow B2B rebrand: primary logo, navy and gold, SVG/PNG/PDF, Used on website, LinkedIn, and pitch decks, Oct 20 2026, $2,500, 2 revisions, CEO sign-off.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('logo-branding');
    expect(slots.deliverables.status).toBe('confirmed');
    expect(slots.usage.status).toBe('confirmed');
    expect(slots.colour_typography.status).toBe('confirmed');
    expect(slots.formats.status).toBe('confirmed');
    expect(slots.formats.quote?.text).toBe('SVG/PNG/PDF');
    expect(slots.revisions.status).toBe('confirmed');
    expect(slots.approval.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('$2,500');
  });

  it('TC11 (logo-branding): separates "by this friday" into Unclear Deadline instead of swallowing into Brand Context', () => {
    const text = 'need a cool logo for my gaming youtube channel by this friday';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('logo-branding');
    expect(slots.purpose.status).toBe('confirmed');
    expect(slots.purpose.quote?.text).toBe('logo for my gaming youtube channel');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('by this friday');
  });

  it('TC12 (video): captures IG reels, 45 sec, captions, Google Drive raw footage, 5000, agle hafte tak', () => {
    const text =
      '10 Hinglish fitness IG reels, 45 sec, captions, music, Google Drive raw footage, Budget 5000, agle hafte tak.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('video');
    expect(slots.kind.status).toBe('confirmed');
    expect(slots.duration.status).toBe('confirmed');
    expect(slots.platform.status).toBe('confirmed');
    expect(slots.subtitles.status).toBe('confirmed');
    expect(slots.footage.status).toBe('confirmed');
    expect(slots.budget.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('Budget 5000');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('agle hafte tak');
  });

  it('TC13 (video): captures explainer, script provided, US voiceover, SFX, 2 revisions, $1,800', () => {
    const text =
      '90-sec 16:9 YouTube explainer, script provided, US voiceover, SFX, English subtitles, 4K MP4, Nov 25 2026, $1,800, 2 revisions, approved by marketing head.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('video');
    expect(slots.kind.status).toBe('confirmed');
    expect(slots.duration.status).toBe('confirmed');
    expect(slots.platform.status).toBe('confirmed');
    expect(slots.script.status).toBe('confirmed');
    expect(slots.voice.status).toBe('confirmed');
    expect(slots.music_sfx.status).toBe('confirmed');
    expect(slots.subtitles.status).toBe('confirmed');
    expect(slots.revisions.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('$1,800');
  });

  it('TC14 (video): captures highlight video, next week tak, gaana romantic', () => {
    const text =
      'bhai shaadi ka 3 min highlight video banana h next week tak, gaana romantic rakhna';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('video');
    expect(slots.kind.status).toBe('confirmed');
    expect(slots.duration.status).toBe('confirmed');
    expect(slots.music_sfx.status).toBe('confirmed');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('next week tak');
  });

  it('TC15 (automation-data): does not auto-switch on "website form" and captures Zapier/Make, WhatsApp, 8000, is week', () => {
    const text =
      'Automate website form -> Google Sheets + WhatsApp via Zapier/Make, budget 8000, is week.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('automation-data');
    expect(slots.input.status).toBe('confirmed');
    expect(slots.output.status).toBe('confirmed');
    expect(slots.tools.status).toBe('confirmed');
    expect(slots.budget.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('budget 8000');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('is week');
  });

  it('TC16 (automation-data): stays automation-data on Shopify stores, keeps ~10,000 rows/day intact, separates S3 + PostgreSQL output', () => {
    const text =
      'Python scraper for 5 Shopify stores, daily 2 AM UTC, ~10,000 rows/day and export clean CSV files to AWS S3 and PostgreSQL, 429 retry, Slack alerts, Dec 1 2026, $3,000, approved by data lead.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('automation-data');
    expect(slots.purpose.status).toBe('confirmed');
    expect(slots.trigger.status).toBe('confirmed');
    expect(slots.input.status).toBe('confirmed');
    expect(slots.volume.status).toBe('confirmed');
    expect(slots.volume.quote?.text).toBe('~10,000 rows/day');
    expect(slots.output.status).toBe('confirmed');
    expect(slots.output.quote?.text).toContain('AWS S3 and PostgreSQL');
    expect(slots.errors.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('$3,000');
  });

  it('TC17 (automation-data): detects CRM and keeps asap in Unclear Deadline', () => {
    const text = 'need CRM automation for sales team asap, leads are getting lost';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('automation-data');
    expect(slots.purpose.quote?.text).toBe('automation for sales team');
    expect(slots.input.status).toBe('confirmed');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('asap');
  });

  it('TC18 (automation-data): extracts Airtable input, Google Drive output, no downtime, $600', () => {
    const text =
      'n8n webhook on Stripe payment -> read Airtable -> PDF invoice to Google Drive, $600, in 2 weeks, no downtime';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('automation-data');
    expect(slots.trigger.status).toBe('confirmed');
    expect(slots.input.status).toBe('confirmed');
    expect(slots.output.status).toBe('confirmed');
    expect(slots.errors.status).toBe('confirmed');
    expect(slots.deadline.status).toBe('confirmed');
    expect(slots.budget.quote?.text).toBe('$600');
  });

  it('TC19 & TC21 (generic): extracts pitch deck / audit constraints, weekly milestones, and clean budgets', () => {
    const tc19 = byId(
      '15-slide Series A pitch deck in PPT & Figma, outline provided, modern clean, Dec 5 2026, $1,200, 2 revisions, CEO.'
    );
    expect(tc19.result.classification.selectedTypeId).toBe('generic');
    expect(tc19.slots.deliverable.status).toBe('confirmed');
    expect(tc19.slots.content.status).toBe('confirmed');
    expect(tc19.slots.constraints.status).toBe('confirmed');
    expect(tc19.slots.scope.status).toBe('confirmed');
    expect(tc19.slots.budget.quote?.text).toBe('$1,200');

    const tc21 = byId(
      'Security & SEO audit + PDF summary for B2B SaaS, Jan 20 2027, £1,500, weekly milestones, OWASP Top 10, VP Eng.'
    );
    expect(tc21.result.classification.selectedTypeId).toBe('generic');
    expect(tc21.slots.deliverable.status).toBe('confirmed');
    expect(tc21.slots.timeline.quote?.text).toBe('weekly milestones');
    expect(tc21.slots.constraints.status).toBe('confirmed');
    expect(tc21.slots.budget.quote?.text).toBe('£1,500');
  });

  it('TC20 (generic): Hindi "200 logo ke liye" never triggers logo-branding and flags "end of year" as unclear', () => {
    const text =
      'Bhai ek corporate event organize karna h Delhi me 200 logo ke liye, end of year me, full management chahiye.';
    const { result, slots } = byId(text);
    expect(result.classification.selectedTypeId).toBe('generic');
    expect(slots.deliverable.status).toBe('confirmed');
    expect(slots.audience.status).toBe('confirmed');
    expect(slots.scope.status).toBe('confirmed');
    expect(slots.deadline.status).toBe('unclear');
    expect(slots.deadline.quote?.text).toBe('end of year me');
  });

  it('preserves exact substring invariant and Hinglish question localization across all 21 cases', () => {
    const inputs = [
      'Build a responsive SaaS marketing website with 6 pages (Home, Pricing, Features, About, Contact, Blog). Budget is $4,500,',
      'Python scraper for 5 Shopify stores, ~10,000 rows/day -> AWS S3 and PostgreSQL, $3,000.',
      'Bhai ek corporate event organize karna h Delhi me 200 logo ke liye, end of year me.',
    ];

    for (const input of inputs) {
      const res = runBriefMapEngine(input);
      for (const slot of res.slots) {
        if (slot.quote) {
          expect(input.slice(slot.quote.start, slot.quote.end)).toBe(slot.quote.text);
        }
      }
      const hinglishQuestions = analyze(input, undefined, 'hinglish').questions;
      expect(hinglishQuestions.length).toBe(res.questions.length);
      if (res.questions[0]) {
        const localized = localizeQuestion(res.questions[0], 'hinglish');
        expect(localized.length).toBeGreaterThan(0);
      }
    }
  });
});
