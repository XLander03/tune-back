export interface Spend {
  day: number;
  used: number;
}

interface LimiterOptions {
  perMinute?: number;
  perDay?: number;
  now?: () => number;
  /** Where today's count had got to, if it was stored. */
  spend?: Spend;
}

/** A per-visitor burst limit plus a daily ceiling for the whole site. Pure logic: storage is the caller's job. */
export function createLimiter({ perMinute = 10, perDay = 500, now = Date.now, spend = { day: 0, used: 0 } }: LimiterOptions = {}) {
  const visitors = new Map<string, number[]>();
  let { day, used } = spend;

  return {
    get spend(): Spend {
      return { day, used };
    },
    take(visitor: string): boolean {
      const t = now();
      const today = Math.floor(t / 86_400_000);
      if (today !== day) {
        day = today;
        used = 0;
      }
      if (used >= perDay) return false;

      const recent = (visitors.get(visitor) ?? []).filter((at) => t - at < 60_000);
      if (recent.length >= perMinute) return false;
      recent.push(t);
      visitors.set(visitor, recent);
      used += 1;

      if (visitors.size > 5000) {
        for (const [key, times] of visitors) if (t - (times.at(-1) ?? 0) >= 60_000) visitors.delete(key);
      }
      return true;
    },
  };
}
