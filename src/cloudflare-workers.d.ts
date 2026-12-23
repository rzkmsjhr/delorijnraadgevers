/**
 * The part of Cloudflare's runtime this site uses. The full types are generated into
 * .cloudflare/ by a build, too late for `npm run check` on a fresh clone.
 */
declare module 'cloudflare:workers' {
  export const env: {
    RATE_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
  };
}
