/** Cloudflare's own rate limiter, set up in cloudflare.config.ts. */
import { env } from 'cloudflare:workers';

export async function withinEdgeLimit(key: string): Promise<boolean> {
  const { success } = await env.RATE_LIMITER.limit({ key });
  return success;
}
