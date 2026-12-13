import type { EvaluatedSlot, PrioritizedQuestion } from './types';
import { TBC_VALUE } from './matcher';

export type QuestionLanguage = 'en' | 'hinglish';

const HINGLISH_BY_SLOT: Record<string, string> = {
  purpose: 'Is project ka main goal aur target audience kya hai?',
  deliverable: 'Exact kya deliverable banana hai?',
  page_list: 'Kaun-kaun se exact pages chahiye aur total kitne pages honge?',
  features: 'Kaun-se specific features (forms, login, payment, booking) zaroori hain?',
  content_owner: 'Final text, photos aur branding assets kaun bhejega aur kab tak milenge?',
  style_refs: 'Kya aap 2–3 reference links bhej sakte hain jaisa look aur style chahiye?',
  timeline: 'Kickoff se launch tak aapka expected timeline aur review milestones kya hain?',
  deadline: 'Exact kaunsi calendar date ko yeh delivered chahiye?',
  domain_hosting: 'Kya domain aur hosting aapke paas already hai, ya humein setup karna hoga?',
  form_routing: 'Contact form ya inquiries kis email, WhatsApp ya CRM par aani chahiye?',
  approval: 'Final approval kaun dega aur kaam kab complete maana jayega?',
  budget: 'Is project ke liye aapka target budget range kya hai?',
  maintenance: 'Launch ke baad updates, backups aur maintenance kaun sambhalega?',
  analytics: 'Kya aapko Google Analytics / visitor tracking setup chahiye?',
  platforms: 'App Android ke liye chahiye, iOS ke liye, ya dono platforms ke liye?',
  screens: 'App me exact kaun-kaun si screens aur user flows honge?',
  backend: 'Kya existing backend/API hai ya humein naya server/API banana hoga?',
  accounts: 'Play Store / Apple Developer account kiske naam par hai aur access kaun dega?',
  design: 'Kya koi Figma file ya 2–3 reference apps hain jaisa design chahiye?',
  push: 'Kya push notifications chahiye aur kis event par bhejni hain?',
  deliverables: 'Sirf logo chahiye ya colour palette, fonts aur brand guidelines bhi?',
  usage: 'Logo kahan-kahan use hoga (website, packaging, signboard, social media)?',
  colour_typography: 'Koi specific brand colours, hex codes ya font preference hai?',
  formats: 'Aapko kaun-se file formats chahiye (SVG, PNG, PDF, AI/EPS)?',
  revisions: 'Kitne concept options aur revision rounds include karne hain?',
  references: 'Kya aap 2–3 pasand aaye logos ya mood board share kar sakte hain?',
  ownership: 'Final payment ke baad full commercial ownership aur source files kiske paas rahengi?',
  kind: 'Exact kis type ka video chahiye (promo, tutorial, explainer, reel ya ad)?',
  duration: 'Final edited video ki length kitni honi chahiye (seconds/minutes)?',
  platform: 'Video kis platform aur aspect ratio (9:16, 16:9, 1:1) ke liye chahiye?',
  script: 'Script kaun likhega aur edit se pehle approve kaun karega?',
  footage: 'Raw footage, clips ya stock videos kaun provide karega?',
  voice: 'Kya voiceover chahiye? Agar haan, toh kis language aur tone me?',
  subtitles: 'Kya video me subtitles/captions daalne hain aur kis language me?',
  music_sfx: 'Background music aur SFX royalty-free use karein ya aap track bhejenge?',
  trigger: 'Automation kis exact event ya schedule par start honi chahiye?',
  input: 'Input data kahan se aayega aur uska exact format kya hai?',
  output: 'Processed output kahan aur kis format me deliver hona chahiye?',
  tools: 'Kaun-se tools/platforms use karne hain (n8n, Zapier, Make, Google Sheets, Python)?',
  volume: 'Roz ya mahine me lagbhag kitne records/rows process honge?',
  credentials: 'Required API keys, logins aur account access kaun share karega?',
  errors: 'Agar koi step fail ho jaye ya API error aaye toh kya fallback/alert hona chahiye?',
  audience: 'Is kaam ki target audience ya end users kaun hain?',
  scope: 'Exact kya cheezein scope me hain aur kya out of scope hai?',
  constraints: 'Koi mandatory file format, tool ya technical constraint hai kya?',
};

export function localizeQuestion(
  question: PrioritizedQuestion,
  lang: QuestionLanguage = 'en'
): string {
  if (lang === 'en') return question.question;

  const quotedMatch = /^You mentioned "([^"]+)" — /.exec(question.question);
  if (quotedMatch) {
    const phrase = quotedMatch[1];
    if (question.slotId === 'deadline') {
      return `Aapne "${phrase}" likha hai — exact kaunsi calendar date ko delivered chahiye?`;
    }
    if (question.slotId === 'timeline') {
      return `Aapne "${phrase}" likha hai — exact timeline aur milestones kya rahenge?`;
    }
    if (question.slotId === 'budget') {
      return `Aapne "${phrase}" likha hai — aapka target budget range kya hai?`;
    }
  }

  return HINGLISH_BY_SLOT[question.slotId] ?? question.question;
}

export function formatBriefMarkdown(
  slots: EvaluatedSlot[],
  edits: Record<string, string> = {}
): string {
  const sections = slots.map((slot) => {
    const value =
      edits[slot.id] ?? (slot.status === 'confirmed' ? slot.briefValue : TBC_VALUE);
    return `## ${slot.label}\n${value}`;
  });
  return `# Project brief\n\n${sections.join('\n\n')}`;
}

export function formatQuestionsText(
  questions: PrioritizedQuestion[],
  lang: QuestionLanguage = 'en'
): string {
  return questions
    .map((q, index) => `${index + 1}. ${localizeQuestion(q, lang)}`)
    .join('\n');
}

export function formatWhatsAppQuestions(
  items: Array<{ label: string; text: string }>,
  lang: QuestionLanguage = 'en'
): string {
  if (!items.length) return '';
  const heading =
    lang === 'hinglish'
      ? '*Project start karne se pehle kuch quick details confirm karni hain:*'
      : '*Quick questions to confirm before we begin:*';
  const lines = items.map(
    (item, idx) => `${idx + 1}. *${item.label}:* ${item.text}`
  );
  return `${heading}\n\n${lines.join('\n')}`;
}
