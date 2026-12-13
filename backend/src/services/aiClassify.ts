const TYPES = ['website', 'mobile-app', 'logo-branding', 'video', 'automation-data', 'generic'];

export const aiEnabled = () =>
  process.env.ENABLE_AI_FALLBACK === 'true' && !!process.env.GROQ_API_KEY && !!process.env.GROQ_MODEL;

export async function aiClassify(text: string) {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL, temperature: 0,
      messages: [
        { role: 'system', content: `Classify the client request. Reply with one word only: ${TYPES.join(', ')}.` },
        { role: 'user', content: text },
      ],
    }),
  });
  if (!r.ok) throw new Error(`AI ${r.status}`);
  const data = (await r.json()) as { choices: { message: { content: string } }[] };
  const type = data.choices[0]?.message.content.trim().toLowerCase();
  return TYPES.includes(type) ? type : 'generic';
}
