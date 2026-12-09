import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';

const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: config.missing.length === 0,
    missingKeys: config.missing,
    commuteTimes: Boolean(config.googleMapsKey),
  });
});

// In production the server also serves the built React app.
const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*path}', (_req, res) => res.sendFile(`${clientDist}/index.html`));
}

app.listen(config.port, async () => {
  const url = `http://localhost:${config.port}`;
  console.log(`Server running at ${url}`);
  if (config.missing.length) {
    console.warn(`Missing keys in .env: ${config.missing.join(', ')}`);
  }
  if (process.argv.includes('--open')) {
    const { default: open } = await import('open');
    open(url);
  }
});
