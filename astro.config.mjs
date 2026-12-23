// @ts-check
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, envField, fontProviders } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import cloudflare from '@astrojs/cloudflare';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import staticSecurityHeaders from './src/integrations/static-headers.ts';
import obfuscateClasses from './src/integrations/obfuscate-classes.ts';

// Read .env (Node >= 20.12). Real environment variables take precedence.
try {
  process.loadEnvFile();
} catch {
  // no .env file
}
const copilotEnabled = ['true', '1'].includes(process.env.ENABLE_AI_COPILOT ?? '');

// The live site runs on Cloudflare Workers (docs/DEPLOY_CLOUDFLARE.md). Workers have no
// disk, and two modes save content to disk: the dev server (Keystatic in local mode) and
// staging with the Copilot. Those two run on Node.
const runsOnNode = process.argv[2] === 'dev' || copilotEnabled;

// Public origin of the deployment, e.g. https://client.com. Used for canonical
// URLs, the sitemap, robots.txt, llms.txt and JSON-LD.
const siteUrl = process.env.SITE_URL?.trim() || undefined;
if (!siteUrl) {
  console.warn('[agency] SITE_URL is not set: canonical URLs fall back to localhost and no sitemap is generated.');
}

// Same rule as src/lib/site.ts getSiteEnv(), evaluated at build time.
const isProductionBuild = process.env.SITE_ENV ? process.env.SITE_ENV === 'production' : !copilotEnabled;

/**
 * Registers the secret CMS entry path (CMS_PATH, e.g. /studio-8f3k2q) as an exact
 * on-demand route. Keystatic itself stays at /keystatic, where the middleware hides
 * it until the visitor has come through this path. See docs/SECURITY.md.
 * @returns {import('astro').AstroIntegration}
 */
const cmsGateRoute = () => ({
  name: 'agency:cms-gate',
  hooks: {
    'astro:config:setup': ({ injectRoute, logger }) => {
      const raw = process.env.CMS_PATH?.trim();
      if (!raw) return;
      const pattern = '/' + raw.replace(/^\/+|\/+$/g, '');
      if (!/^\/[A-Za-z0-9._~-]{8,}$/.test(pattern) || /^\/(keystatic|api|_astro|_image)/.test(pattern)) {
        logger.error('CMS_PATH must be one URL-safe path segment of 8+ characters, e.g. /studio-8f3k2q. Ignoring it.');
        return;
      }
      injectRoute({ pattern, entrypoint: './src/integrations/cms-gate-endpoint.ts', prerender: false });
    },
  },
});

// Content pages built from src/content/pages/*.json and src/content/aanbod/*.json.
const CONTENT_ROUTES = new Set([
  'src/pages/index.astro',
  'src/pages/[...slug].astro',
  'src/pages/aanbod/[slug].astro',
]);

/**
 * Static by default. When ENABLE_AI_COPILOT is on (staging), render the content
 * pages on demand instead, so Copilot and Keystatic edits show without a rebuild.
 * @returns {import('astro').AstroIntegration}
 */
const contentRenderMode = () => ({
  name: 'agency:content-render-mode',
  hooks: {
    'astro:route:setup': ({ route }) => {
      if (copilotEnabled && CONTENT_ROUTES.has(route.component)) {
        route.prerender = false;
      }
    },
  },
});

/**
 * Redirects managed in Keystatic (Settings → Redirects), stored in
 * src/content/settings/redirects.json. Applied at build time.
 * @returns {Record<string, { status: 301 | 302 | 307 | 308; destination: string }>}
 */
function loadRedirects() {
  const file = new URL('./src/content/settings/redirects.json', import.meta.url);
  if (!fs.existsSync(file)) return {};
  /** @type {{ rules?: Array<{ from?: string; to?: string; permanent?: boolean }> }} */
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  /** @type {Record<string, { status: 301 | 302; destination: string }>} */
  const redirects = {};
  for (const rule of data.rules ?? []) {
    const from = rule.from?.trim();
    const to = rule.to?.trim();
    if (!from?.startsWith('/') || !to || from === to) {
      console.warn(`[agency] Skipping invalid redirect: ${JSON.stringify(rule)}`);
      continue;
    }
    redirects[from] = { status: rule.permanent === false ? 302 : 301, destination: to };
  }
  return redirects;
}

/**
 * Pages ticked "Hide from search engines" in Keystatic. They are left out of the sitemap.
 * @returns {Set<string>} URL paths such as "/thank-you"
 */
function loadNoindexPaths() {
  const dir = new URL('./src/content/pages/', import.meta.url);
  const paths = new Set();
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.json')) continue;
    const page = JSON.parse(fs.readFileSync(new URL(file, dir), 'utf8'));
    if (page.seo?.noindex) {
      const slug = file.replace(/\.json$/, '');
      paths.add(slug === 'home' ? '/' : `/${slug}`);
    }
  }
  return paths;
}
const noindexPaths = loadNoindexPaths();

// https://astro.build/config
export default defineConfig({
  site: siteUrl,
  // Prerender everything by default. Routes that need a server
  // (/api/*, /keystatic) opt out with `export const prerender = false`.
  output: 'static',
  adapter: runsOnNode
    ? node({
        mode: 'standalone',
        // Serve the security headers from dist/_headers.json for prerendered pages.
        staticHeaders: true,
      })
    : cloudflare({
        // Pages are built from the JSON files in src/content, which takes node:fs.
        prerenderEnvironment: 'node',
        // Resize photos during the build, so no paid image service is needed.
        imageService: 'compile',
      }),
  // Nothing uses sessions. Off means no storage to create on Cloudflare.
  session: false,
  redirects: loadRedirects(),
  // Downloaded at build time and served from this site, so visitors never contact Google.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Newsreader',
      cssVariable: '--font-newsreader',
      weights: ['400 600'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
      options: { experimental: { variableAxis: { opsz: [['6', '72']] } } },
    },
    {
      provider: fontProviders.google(),
      name: 'Libre Franklin',
      cssVariable: '--font-libre-franklin',
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Arial', 'sans-serif'],
    },
  ],
  integrations: [
    react(),
    keystatic(),
    contentRenderMode(),
    cmsGateRoute(),
    // T15: short class names in production builds. Runs before the headers step;
    // it never changes scripts, so CSP hashes are unaffected. OBFUSCATE_CLASSES=false turns it off.
    obfuscateClasses({
      enabled: !copilotEnabled && process.env.OBFUSCATE_CLASSES !== 'false',
      // tailwindcss-obfuscator options (applied after rendering, see the integration).
      obfuscator: {
        prefix: '',
        randomLength: 4,
        content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
        // prose: typography plugin · note-content: CMS note blocks · cky-: CookieYes banner
        exclude: [/^prose/, /^not-prose/, /^note-content/, /^cky-/],
      },
    }),
    staticSecurityHeaders({ production: isProductionBuild, https: !!siteUrl?.startsWith('https:') }),
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/$/, '') || '/';
        return !/^\/(keystatic|api)(\/|$)|^\/404$/.test(path) && !noindexPaths.has(path);
      },
    }),
  ],
  env: {
    // Typed, validated environment variables. Import them from 'astro:env/server'
    // or 'astro:env/client'. All are optional, and features switch off when unset.
    schema: {
      SITE_URL: envField.string({ context: 'server', access: 'public', optional: true, url: true }),
      SITE_ENV: envField.enum({
        context: 'server',
        access: 'public',
        optional: true,
        values: ['production', 'staging', 'development'],
      }),
      PUBLIC_GA_ID: envField.string({ context: 'client', access: 'public', optional: true, startsWith: 'G-' }),
      PUBLIC_COOKIEYES_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_GSC_VERIFICATION: envField.string({ context: 'client', access: 'public', optional: true }),
      // Security (see docs/SECURITY.md)
      CMS_PATH: envField.string({ context: 'server', access: 'secret', optional: true }),
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Contact form delivery through Microsoft 365 (see docs/CONTACT_FORM.md)
      MS_TENANT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      MS_CLIENT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      MS_CLIENT_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO_EMAIL: envField.string({ context: 'server', access: 'secret', default: 'raadgevers@delorijn.nl' }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '#edge-rate-limit': fileURLToPath(
          new URL(`./src/lib/security/edge-rate-limit.${runsOnNode ? 'node' : 'cloudflare'}.ts`, import.meta.url)
        ),
      },
    },
  },
});
