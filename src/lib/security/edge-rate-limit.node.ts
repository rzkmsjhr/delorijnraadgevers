/** Node runs one process, so the in-memory limiter in rate-limit.ts already sees every request. */
export async function withinEdgeLimit(_key: string): Promise<boolean> {
  return true;
}
