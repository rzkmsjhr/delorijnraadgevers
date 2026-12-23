/**
 * Stops a Cloudflare build with settings that would put a broken site online.
 * Runs before `npm run build:cloudflare` and `npm run deploy`. See docs/DEPLOY_CLOUDFLARE.md.
 */
try {
  process.loadEnvFile();
} catch {
  // no .env file
}

const { SITE_URL = '', SITE_ENV = '', ENABLE_AI_COPILOT = '' } = process.env;
const LIVE_URL = 'https://delorijnraadgevers.nl';
const problems = [];

if (!['production', 'staging'].includes(SITE_ENV)) {
  problems.push('SITE_ENV must be "production" (the live site) or "staging" (a test).');
}
if (!/^https:\/\/[^/]+$/.test(SITE_URL)) {
  problems.push(`SITE_URL must be the public address without a slash at the end, e.g. ${LIVE_URL}. Now: "${SITE_URL}".`);
} else if (SITE_ENV === 'production' && SITE_URL !== LIVE_URL) {
  problems.push(`SITE_ENV is "production", so SITE_URL must be ${LIVE_URL}. Now: "${SITE_URL}".`);
} else if (SITE_ENV === 'staging' && SITE_URL === LIVE_URL) {
  problems.push('SITE_ENV is "staging", so SITE_URL must be the test address, not the live one.');
}
if (['true', '1'].includes(ENABLE_AI_COPILOT)) {
  problems.push('ENABLE_AI_COPILOT must be "false": the Copilot saves files, and Cloudflare Workers have no disk.');
}

if (problems.length) {
  console.error(`Not building for Cloudflare:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`Building for Cloudflare: ${SITE_ENV}, ${SITE_URL}`);
