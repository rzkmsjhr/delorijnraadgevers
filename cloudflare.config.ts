/**
 * The Cloudflare Workers that serve this site. Steps: docs/DEPLOY_CLOUDFLARE.md.
 *
 * SITE_ENV=production builds the live Worker, on the real domain only. Anything else builds
 * a separate test Worker on a workers.dev address, so a test can never replace the live site.
 *
 * Don't set `assets.notFoundHandling`: Cloudflare would then answer unknown addresses
 * itself, and /api and /keystatic would no longer reach the Worker. Astro serves the 404 page.
 */
import { bindings, defineConfig } from 'cf/config';

const live = process.env.SITE_ENV === 'production';

// Values are set outside this file. A declared secret that is missing stops the deploy, so the
// live site can't go online with a contact form that doesn't send. Locally they come from .dev.vars.
const mailSecrets = {
  MS_TENANT_ID: bindings.secret(),
  MS_CLIENT_ID: bindings.secret(),
  MS_CLIENT_SECRET: bindings.secret(),
  CONTACT_FROM_EMAIL: bindings.secret(),
};

export default defineConfig({
  worker: {
    name: live ? 'delorijnraadgevers' : 'delorijnraadgevers-test',
    compatibilityDate: '2026-12-01',
    // www is sent here by a redirect rule in the Cloudflare dashboard.
    domains: live ? ['delorijnraadgevers.nl'] : [],
    workersDev: !live,
    previewUrls: false,
    // Errors of the contact form end up in the dashboard under Observability.
    observability: { enabled: true },
    env: {
      // Counted per Cloudflare location, across Worker instances. See src/lib/security/rate-limit.ts.
      RATE_LIMITER: bindings.rateLimit({ namespace: live ? '1001' : '1002', simple: { limit: 5, period: 60 } }),
      // The test Worker may run without mail. The form then shows the phone number instead.
      ...(live ? mailSecrets : {}),
    },
  },
});
