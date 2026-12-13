import express from 'express';
import { classifyRouter } from './routes/classify.js';

export const app = express();
app.use(express.json({ limit: '64kb' }));
app.get('/api/health', (_req, res) => { res.json({ ok: true }); });
app.use('/api/classify', classifyRouter);
