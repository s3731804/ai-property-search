import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(envPath)) process.loadEnvFile(envPath);

const required = ['ANTHROPIC_API_KEY', 'DOMAIN_API_KEY'];

export const config = {
  port: Number(process.env.PORT) || 3001,
  anthropicKey: process.env.ANTHROPIC_API_KEY,
  domainKey: process.env.DOMAIN_API_KEY,
  googleMapsKey: process.env.GOOGLE_MAPS_API_KEY || null,
  missing: required.filter((k) => !process.env[k]),
};
