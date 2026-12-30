/**
 * In-memory spending guard: a per-visitor burst limit plus a daily ceiling for the whole site.
 * Resets on restart and is per process; use a shared store if you run several instances.
 */
export function createLimiter({ perMinute = 10, perDay = 500, now = Date.now } = {}) {
  const visitors = new Map();
  let day = null;
  let usedToday = 0;

  return {
    take(key) {
      const t = now();
      const today = Math.floor(t / 86_400_000);
      if (today !== day) {
        day = today;
        usedToday = 0;
      }
      if (usedToday >= perDay) return false;

      const recent = (visitors.get(key) ?? []).filter((at) => t - at < 60_000);
      if (recent.length >= perMinute) return false;
      recent.push(t);
      visitors.set(key, recent);
      usedToday += 1;

      if (visitors.size > 5000) {
        for (const [k, times] of visitors) if (t - times.at(-1) >= 60_000) visitors.delete(k);
      }
      return true;
    },
  };
}
