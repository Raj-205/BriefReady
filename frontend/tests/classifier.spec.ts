import { describe, expect, it } from 'vitest';
import { analyze, classify } from '../src/features/analyze';

// 30 sample requests: har type ke 5
const cases: Record<string, string[]> = {
  website: ['I need a website for my bakery', 'Add a menu page and contact form', 'Our website needs a new domain', 'Make a web page for the event', 'Redo the website this month'],
  'mobile-app': ['Build a delivery app', 'Need a mobile app for my gym', 'App for Android and iOS', 'We want an Android version', 'An app to book tables'],
  'logo-branding': ['Design a logo', 'Logo with brand colours', 'We need branding for a cafe', 'New logo for packaging', 'Refresh our branding and logo'],
  video: ['Edit a video for Instagram', 'Make a reel with subtitles', 'Promo video from our footage', 'A 30 sec reel', 'Add subtitles to my video'],
  'automation-data': ['Automate our invoices', 'Set up an n8n flow', 'Zapier automation for leads', 'Automate a spreadsheet report', 'Need automation for orders'],
  generic: ['I need some help', 'Can you do this work?', 'Please check my message', 'Something nice for my shop', 'Call me tomorrow'],
};

describe('classify', () => {
  for (const [type, texts] of Object.entries(cases))
    it.each(texts)(`${type}: %s`, text => expect(classify(text).type).toBe(type));

  it('asks the user for a mixed request', () => {
    expect(classify('I need a website and a logo').needsUserChoice).toBe(true);
  });
});

describe('analyze', () => {
  const slot = (text: string, id: string) => analyze(text, 'website').slots.find(s => s.id === id)!;

  it('marks vague words as Unclear', () => expect(slot('Launch quickly', 'deadline').status).toBe('Unclear'));
  it('marks a date as Confirmed', () => expect(slot('Launch by 20 November', 'deadline').status).toBe('Confirmed'));
  it('keeps quote offsets correct', () => {
    const text = 'Launch by 20 November';
    const q = slot(text, 'deadline').quote!;
    expect(text.slice(q.start, q.end)).toBe(q.text);
  });
  it('scores an empty request 0', () => expect(analyze('').score).toBe(0));
});
