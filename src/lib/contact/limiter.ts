/**
 * Counts in the memory of this process. After a restart it starts again, and several instances count separately.
 * This is enough for one instance. See docs/configuration.md.
 */
export class RateLimiter {
  private readonly hits = new Map<string, number[]>();
  constructor(private readonly maxKeys = 10_000) {}

  /** True when this attempt is allowed. It counts at once. */
  take(key: string, max: number, windowMs: number, now = Date.now()): boolean {
    const recent = (this.hits.get(key) ?? []).filter((time) => now - time < windowMs);
    this.hits.delete(key);
    this.forget(windowMs, now);
    const allowed = recent.length < max;
    if (allowed) recent.push(now);
    this.hits.set(key, recent);
    return allowed;
  }

  private forget(windowMs: number, now: number) {
    for (const [key, times] of this.hits) if (times.every((time) => now - time >= windowMs)) this.hits.delete(key);
    // Still full: the oldest goes, so memory stays bounded.
    const oldest = this.hits.size >= this.maxKeys ? this.hits.keys().next().value : undefined;
    if (oldest !== undefined) this.hits.delete(oldest);
  }
}

/** The same message within a few minutes is sent once, also when both requests arrive together. */
export class Duplicates {
  private readonly sent = new Map<string, { at: number; result: Promise<void> }>();
  constructor(
    private readonly keepMs = 10 * 60_000,
    private readonly maxKeys = 1000,
  ) {}

  find(key: string, now = Date.now()): Promise<void> | undefined {
    for (const [k, { at }] of this.sent) if (now - at >= this.keepMs) this.sent.delete(k);
    return this.sent.get(key)?.result;
  }
  run(key: string, send: () => Promise<void>, now = Date.now()): Promise<void> {
    const result = send();
    if (this.sent.size >= this.maxKeys) this.sent.delete(this.sent.keys().next().value!);
    this.sent.set(key, { at: now, result });
    // A failed message may be sent again.
    result.catch(() => this.sent.delete(key));
    return result;
  }
}
