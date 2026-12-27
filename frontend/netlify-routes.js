import { writeFileSync } from 'node:fs';

const { API_ORIGIN, VITE_API_URL } = process.env;
if (VITE_API_URL) {
  throw new Error('Unset VITE_API_URL on Netlify so requests use the same-origin proxy.');
}
if (!API_ORIGIN || !URL.canParse(API_ORIGIN)) {
  throw new Error('Set API_ORIGIN to the public HTTPS origin of the FastAPI service.');
}
const { protocol, origin } = new URL(API_ORIGIN);
if (protocol !== 'https:' || ![origin, origin + '/'].includes(API_ORIGIN)) {
  throw new Error('API_ORIGIN must be an HTTPS origin without credentials, path or query.');
}

// Keep API routes ahead of the SPA fallback, including browser OAuth redirects.
writeFileSync('dist/_redirects', [
  '/api ' + origin + '/api 200!',
  '/api/* ' + origin + '/api/:splat 200!',
  '/health ' + origin + '/health 200!',
  '/health/* ' + origin + '/health/:splat 200!',
  '/* /index.html 200',
  '',
].join('\n'));
