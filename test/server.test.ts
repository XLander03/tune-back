import assert from "node:assert/strict";
import test from "node:test";
import { type CompanionRequest, normaliseDecision, normaliseRequest, type StreamMessage } from "../shared/decision.ts";
import { readLines } from "../src/companion/lines.ts";
import { type AppOptions, createApp } from "../worker/app.ts";
import { type Brain, createBrain, type ModelClient } from "../worker/brain.ts";
import { readDraft } from "../worker/draft.ts";
import { createLimiter } from "../worker/limits.ts";

const reply = {
  thought: "hm",
  line: 'Dude, "hello"… é 🕷️ ok?',
  mood: "warm",
  gesture: "wave",
  tuneTo: "none",
  replies: ["Hi"],
  remember: "",
};
const FALLBACK = Symbol("fallback");

/** Plays back a reply in the given pieces, in the shape the SDK streams it. */
function fakeClient(pieces: (string | typeof FALLBACK)[], stop_reason = "end_turn") {
  const calls: { messages: { content: string }[]; system: { text: string }[] }[] = [];
  const state = { aborted: false };
  const stream = (params: (typeof calls)[number]) => {
    calls.push(params);
    return {
      async *[Symbol.asyncIterator]() {
        for (const piece of pieces) {
          if (piece === FALLBACK) yield { type: "content_block_start", content_block: { type: "fallback" } };
          else yield { type: "content_block_delta", delta: { type: "text_delta", text: piece } };
        }
      },
      finalMessage: async () => ({ stop_reason }),
      abort: () => {
        state.aborted = true;
      },
    };
  };
  return { calls, state, client: { beta: { messages: { stream } } } as unknown as ModelClient };
}

function request(body: unknown): CompanionRequest {
  const valid = normaliseRequest(body);
  assert.ok(valid);
  return valid;
}

const poke = { event: { type: "poke" } };
const chop = (text: string, size: number) => text.match(new RegExp(`[\\s\\S]{1,${size}}`, "g")) ?? [];

async function collect(messages: AsyncIterable<StreamMessage>) {
  const all: StreamMessage[] = [];
  for await (const m of messages) all.push(m);
  const line = all.map((m) => (m.type === "line" ? m.text : "")).join("");
  return { all, line, last: all.at(-1) };
}

test("the line streams intact wherever the reply is cut, escapes and emoji included", async () => {
  for (const json of [JSON.stringify(reply), JSON.stringify(reply).replace("é", "\\u00e9").replace("🕷", "\\ud83d\\udd77")]) {
    for (const size of [1, 3, 7, 1000]) {
      const { client } = fakeClient(chop(json, size));
      const { all, line, last } = await collect(createBrain({ client }).reply(request(poke)));
      assert.deepEqual(all[0], { type: "thought", text: "hm" });
      assert.equal(line, reply.line);
      assert.deepEqual(last, { type: "done", decision: normaliseDecision(reply) });
    }
  }
});

test("a draft never shows half an escape sequence", () => {
  assert.equal(readDraft('{"thought":"a","line":"hi\\').line, "hi");
  assert.equal(readDraft('{"thought":"a","line":"hi\\u00').line, "hi");
  assert.equal(readDraft('{"thought":"say \\"line\\": \\"no\\"').line, "");
});

test("the brain sends history and visitor text as conversation, not as system text", async () => {
  const { client, calls } = fakeClient([JSON.stringify(reply)]);
  const history = [
    { role: "user", text: "(poke)" },
    { role: "assistant", text: "Who are you?" },
  ];
  await collect(createBrain({ client }).reply(request({ event: { type: "reply", text: "I am Ada" }, history })));
  assert.equal(calls[0].messages.length, 3);
  assert.match(calls[0].messages[2].content, /I am Ada/);
  assert.doesNotMatch(calls[0].system[0].text, /Ada/);
});

test("refusals and cut-off replies are errors, never a finished reply", async () => {
  for (const stop of ["refusal", "max_tokens", "schema_enforcement_failed"]) {
    const { client, state } = fakeClient([JSON.stringify(reply)], stop);
    await assert.rejects(collect(createBrain({ client }).reply(request(poke))), /no usable reply/);
    assert.ok(state.aborted);
  }
});

test("when a second model takes over, nothing more is shown until its reply is checked", async () => {
  const json = JSON.stringify(reply);
  const cut = json.indexOf("hello");
  for (const second of [json, json.slice(cut)]) {
    const { client } = fakeClient([json.slice(0, cut), FALLBACK, second]);
    const { line, last } = await collect(createBrain({ client }).reply(request(poke)));
    assert.equal(line, 'Dude, "');
    assert.deepEqual(last, { type: "done", decision: normaliseDecision(reply) });
  }
});

// ---- HTTP ---------------------------------------------------------------
const done = { type: "done", decision: normaliseDecision(reply) } as StreamMessage;
const speaking = (...messages: StreamMessage[]): Brain => ({
  async *reply() {
    yield* messages;
  },
});

function site(options: Partial<AppOptions> = {}) {
  const app = createApp({ brain: speaking(done), allow: () => true, log: () => {}, ...options });
  return (body: unknown, headers: Record<string, string> = {}, method = "POST") =>
    app.request("https://site.example/api/companion", {
      method,
      headers,
      body: method === "GET" ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
}

async function lines(res: Response) {
  assert.ok(res.body);
  const all: StreamMessage[] = [];
  for await (const line of readLines(res.body)) all.push(JSON.parse(line));
  return all;
}

test("the API answers, validates and checks origin", async () => {
  const post = site();
  const ok = await post(poke, { Origin: "https://site.example" });
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await lines(ok), [done]);
  assert.equal((await post(poke, { Origin: "https://elsewhere.example" })).status, 403);
  assert.equal((await site({ allowedOrigins: ["https://elsewhere.example"] })(poke, { Origin: "https://elsewhere.example" })).status, 200);
  assert.equal((await post("{nope")).status, 400);
  assert.equal((await post("x".repeat(20_000))).status, 413);
  assert.equal((await post(null, {}, "GET")).status, 405);
});

test("failures are hidden: a plain 503 before he speaks, an error line after", async () => {
  const failing = (...before: StreamMessage[]): Brain => ({
    async *reply() {
      yield* before;
      throw new Error("secret detail");
    },
  });
  const early = await site({ brain: failing() })(poke);
  assert.equal(early.status, 503);
  assert.doesNotMatch(await early.text(), /secret/);

  const late = await site({ brain: failing({ type: "line", text: "So, dude" }) })(poke);
  assert.equal(late.status, 200);
  assert.deepEqual(await lines(late), [{ type: "line", text: "So, dude" }, { type: "error" }]);

  assert.equal((await site({ brain: null })(poke)).status, 503);
});

test("the API counts each visitor, and only usable requests", async () => {
  const seen: string[] = [];
  const post = site({
    allow: (visitor) => {
      seen.push(visitor);
      return seen.length < 2;
    },
  });
  await post("{nope", { "CF-Connecting-IP": "192.0.2.1" });
  assert.equal((await post(poke, { "CF-Connecting-IP": "192.0.2.1" })).status, 200);
  assert.equal((await post(poke, { "CF-Connecting-IP": "192.0.2.2" })).status, 429);
  assert.deepEqual(seen, ["192.0.2.1", "192.0.2.2"]);
});

test("a visitor who leaves early stops the model", async () => {
  const json = JSON.stringify(reply);
  const { client, state } = fakeClient(chop(json, 2));
  const res = await site({ brain: createBrain({ client }) })(poke);
  await res.body?.cancel();
  assert.ok(state.aborted);
});

test("limits apply per visitor per minute and to everyone per day", () => {
  let time = 0;
  const limiter = createLimiter({ perMinute: 2, perDay: 4, now: () => time });
  const take = (who: string) => [1, 2, 3].map(() => limiter.take(who));
  assert.deepEqual(take("a"), [true, true, false]);
  time = 61_000;
  assert.deepEqual(take("b"), [true, true, false]);
  assert.equal(limiter.take("c"), false);
  // A restart picks up where the stored count left off
  assert.equal(createLimiter({ perDay: 4, now: () => time, spend: limiter.spend }).take("d"), false);
  time = 86_400_000;
  assert.equal(limiter.take("c"), true);
});
