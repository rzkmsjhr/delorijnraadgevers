/**
 * Keystatic CMS access policy (T11).
 *
 * Keystatic's admin UI and API are hardcoded to /keystatic and /api/keystatic and
 * can't be moved. Instead, the starter hides them behind a secret entry path:
 *
 *   CMS_PATH=/studio-8f3k2q   → visiting /studio-8f3k2q sets a gate cookie and redirects
 *                               to /keystatic. Without the cookie, /keystatic and
 *                               /api/keystatic return 404, so scanners see nothing.
 *
 * Modes:
 *   open      dev server, or staging with no CMS_PATH. /keystatic works directly.
 *   gated     CMS_PATH is set. /keystatic works only after visiting CMS_PATH.
 *   disabled  production with no CMS_PATH, or local storage on production or Cloudflare. Always 404.
 *
 * The gate is obscurity plus a smaller attack surface, not authentication.
 * Authentication is Keystatic's GitHub (or Keystatic Cloud) login: only accounts with
 * write access to the repo can save.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { CMS_PATH } from 'astro:env/server';
import { isAiCopilotEnabled } from '../ai/env';
import { getSiteEnv } from '../site';

export type CmsMode = 'open' | 'gated' | 'disabled';

export const CMS_GATE_COOKIE = 'cms_gate';
export const CMS_GATE_MAX_AGE = 60 * 60 * 12; // 12 hours

const RESERVED = /^\/(keystatic|api|_astro|_image)(\/|$)/;

/** The configured secret path, normalized ("/studio-x/" → "/studio-x"), or undefined. */
export function cmsSecretPath(): string | undefined {
  const raw = CMS_PATH?.trim();
  if (!raw) return undefined;
  const path = '/' + raw.replace(/^\/+|\/+$/g, '');
  if (path.length < 9 || RESERVED.test(path) || !/^\/[A-Za-z0-9._~-]+$/.test(path)) {
    console.error('[cms] CMS_PATH must be a single path segment of 8+ URL-safe characters, e.g. /studio-8f3k2q. The CMS is disabled.');
    return '/__invalid__';
  }
  return path;
}

function storageKind(): string {
  return (typeof process !== 'undefined' && process.env?.KEYSTATIC_STORAGE_KIND) || 'local';
}

export function cmsMode(): CmsMode {
  const secret = cmsSecretPath();
  if (secret === '/__invalid__') return 'disabled';
  const env = getSiteEnv();
  if (env === 'development') return secret ? 'gated' : 'open';

  if (storageKind() === 'local' && (env === 'production' || !isAiCopilotEnabled())) {
    // Local storage writes to the server's disk: edits would never reach Git and
    // would vanish on the next deploy. Refuse rather than lose client work.
    // Without the Copilot the build is for Cloudflare, which has no disk at all.
    return 'disabled';
  }
  if (secret) return 'gated';
  return env === 'production' ? 'disabled' : 'open';
}

/** Where CMS links should point: the secret path when gated, otherwise /keystatic. */
export function cmsEntryPath(): string {
  return cmsMode() === 'gated' ? (cmsSecretPath() as string) : '/keystatic';
}

/** Cookie value: an HMAC of the secret path, so it can't be forged without knowing CMS_PATH. */
export function cmsGateToken(): string {
  const secret = cmsSecretPath() ?? '';
  return createHmac('sha256', secret).update('keystatic-gate-v1').digest('base64url');
}

export function isValidGateCookie(value: string | undefined): boolean {
  if (!value) return false;
  const expected = Buffer.from(cmsGateToken());
  const given = Buffer.from(value);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export function isCmsRoute(pathname: string): boolean {
  return /^\/(api\/)?keystatic(\/|$)/.test(pathname);
}
