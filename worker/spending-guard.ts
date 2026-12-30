import { DurableObject } from "cloudflare:workers";
import { createLimiter, type Spend } from "./limits.ts";

/**
 * One instance for the whole site, so the daily ceiling holds however many Workers are running.
 * Only the day's total is stored; visitor addresses stay in memory and are never written down.
 */
export class SpendingGuard extends DurableObject<Env> {
  #limiter = createLimiter();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      const perDay = Number(env.COMPANION_DAILY_LIMIT);
      this.#limiter = createLimiter({
        perDay: Number.isFinite(perDay) ? perDay : 500,
        spend: await ctx.storage.get<Spend>("spend"),
      });
    });
  }

  async take(visitor: string): Promise<boolean> {
    const allowed = this.#limiter.take(visitor);
    if (allowed) await this.ctx.storage.put("spend", this.#limiter.spend);
    return allowed;
  }
}
