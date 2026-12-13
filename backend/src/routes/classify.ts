import { Router } from 'express';
import { aiClassify, aiEnabled } from '../services/aiClassify.js';

export const classifyRouter = Router();
let hits = 0;
setInterval(() => { hits = 0; }, 60_000).unref();

classifyRouter.post('/', async (req, res) => {
  if (!aiEnabled()) { res.status(404).json({ error: 'disabled' }); return; }
  const text: unknown = req.body?.text;
  if (typeof text !== 'string' || !text.trim() || text.length > 10000) { res.status(400).json({ error: 'invalid text' }); return; }
  if (++hits > 20) { res.status(429).json({ error: 'try later' }); return; }
  try { res.json({ type: await aiClassify(text) }); }
  catch { res.status(502).json({ error: 'AI unavailable' }); }
});
