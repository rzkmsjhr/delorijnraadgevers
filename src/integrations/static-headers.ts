/**
 * Build step: writes security headers (with a per-page CSP script hash list) for every
 * prerendered HTML page into _headers.json. @astrojs/node serves them when
 * `staticHeaders: true` is set on the adapter.
 *
 * On Cloudflare the same headers go into the client folder's `_headers` file instead.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { inlineScriptHashes, securityHeaders, thirdPartyFromEnv } from '../lib/security/headers';

interface HeaderEntry {
  pathname: string;
  headers: Array<{ key: string; value: string }>;
}

function walkHtml(dir: string, base = dir): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full, base));
    else if (entry.name.endsWith('.html')) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

/** "index.html" → "/", "contact/index.html" → "/contact/", "404.html" → "/404" */
function toPathname(file: string): string {
  if (file === 'index.html') return '/';
  if (file.endsWith('/index.html')) return '/' + file.slice(0, -'index.html'.length);
  return '/' + file.slice(0, -'.html'.length);
}

/** Longest line Cloudflare accepts in `_headers`. It ignores longer ones without failing the deploy. */
const CLOUDFLARE_MAX_LINE = 2000;

export default function staticSecurityHeaders(opts: { production: boolean; https: boolean }): AstroIntegration {
  let outDir: URL;
  let onCloudflare = false;
  return {
    name: 'agency:static-security-headers',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = config.outDir;
        onCloudflare = config.adapter?.name === '@astrojs/cloudflare';
      },
      'astro:build:done': ({ dir, logger }) => {
        const clientDir = fileURLToPath(dir);
        const files = walkHtml(clientDir);

        // The adapter matches entries loosely (`entry.pathname.includes(requestPath)`), so a
        // request can pick up another page's entry. Every page therefore gets the union of
        // all inline-script hashes in the build. That's still strict: only scripts this site
        // ships are allowed.
        const scriptHashes = [
          ...new Set(files.flatMap((file) => inlineScriptHashes(fs.readFileSync(path.join(clientDir, file), 'utf8')))),
        ];
        const values = securityHeaders({
          kind: 'page',
          scriptHashes,
          production: opts.production,
          https: opts.https,
          thirdParty: thirdPartyFromEnv(process.env),
        });

        if (onCloudflare) {
          const lines = Object.entries(values).map(([key, value]) => `  ${key}: ${value}`);
          const tooLong = lines.find((line) => line.length > CLOUDFLARE_MAX_LINE);
          if (tooLong) throw new Error(`Header too long for Cloudflare (${tooLong.length} characters): ${tooLong.slice(0, 60)}`);
          // Appended: the adapter has already written the cache rule for /_astro/ here.
          fs.appendFileSync(path.join(clientDir, '_headers'), `\n/*\n${lines.join('\n')}\n`);
          logger.info(`Added security headers for ${files.length} prerendered pages to _headers`);
          return;
        }

        const headers = Object.entries(values).map(([key, value]) => ({ key, value }));

        const entries: HeaderEntry[] = files
          .map((file) => ({ pathname: toPathname(file), headers }))
          .sort((a, b) => (a.pathname === '/' ? -1 : b.pathname === '/' ? 1 : a.pathname.localeCompare(b.pathname)));

        const file = new URL('_headers.json', outDir);
        fs.writeFileSync(file, JSON.stringify(entries, null, 2));
        logger.info(`Wrote security headers for ${entries.length} prerendered pages to ${fileURLToPath(file)}`);
      },
    },
  };
}
