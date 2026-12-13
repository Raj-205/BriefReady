import { app } from './app.js';
try { process.loadEnvFile('../.env'); } catch { /* .env optional hai */ }
const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`API on ${port}`));
