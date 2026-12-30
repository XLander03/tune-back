import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApi } from "../server/api.js";
import { createBrain } from "../server/brain.js";
import { createLimiter } from "../server/limits.js";

const reply = { thought: "t", line: "Hello?", mood: "warm", gesture: "wave", tuneTo: "none", replies: ["Hi"], remember: "" };

function fakeClient(response) {
  const calls = [];
  return { calls, beta: { messages: { create: async (params) => { calls.push(params); return response; } } } };
}

async function withServer(options, fn) {
  const server = http.createServer(createApi({ limiter: createLimiter(), log: () => {}, ...options }));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}`;
  const post = (body, headers = {}) => fetch(url, { method: "POST", headers, body: typeof body === "string" ? body : JSON.stringify(body) });
  try {
    await fn(post, url);
  } finally {
    server.close();
  }
}

const poke = { event: { type: "poke" } };

test("the brain sends history and visitor text as conversation, not as system text", async () => {
  const client = fakeClient({ stop_reason: "end_turn", content: [{ type: "thinking", thinking: "" }, { type: "text", text: JSON.stringify(reply) }] });
  const decision = await createBrain({ client }).decide({ event: { type: "reply", text: "I am Ada" }, history: [{ role: "assistant", text: "Who are you?" }], context: { chapter: "2024" } });
  assert.equal(decision.line, "Hello?");
  assert.equal(decision.tuneTo, null);
  const [sent] = client.calls;
  assert.equal(sent.messages.length, 2);
  assert.match(sent.messages[1].content, /I am Ada/);
  assert.doesNotMatch(sent.system[0].text, /Ada/);
});

test("refusals and cut-off replies are errors, never shown", async () => {
  for (const stop_reason of ["refusal", "max_tokens", "schema_enforcement_failed"]) {
    const client = fakeClient({ stop_reason, content: [{ type: "text", text: "{" }] });
    await assert.rejects(createBrain({ client }).decide({ event: { type: "poke" }, history: [], context: {} }), /no usable reply/);
  }
});

test("the API answers, validates, checks origin and hides failures", async () => {
  await withServer({ brain: { decide: async () => reply } }, async (post, url) => {
    assert.equal((await post(poke)).status, 200);
    assert.equal((await post(poke, { Origin: url })).status, 200);
    assert.equal((await post(poke, { Origin: "https://elsewhere.example" })).status, 403);
    assert.equal((await post("{nope")).status, 400);
    assert.equal((await post("x".repeat(20_000))).status, 400);
    assert.equal((await fetch(url)).status, 405);
  });
  await withServer({ brain: { decide: async () => { throw new Error("secret detail"); } } }, async (post) => {
    const res = await post(poke);
    assert.equal(res.status, 503);
    assert.doesNotMatch(await res.text(), /secret/);
  });
});

test("limits apply per visitor per minute and to everyone per day", () => {
  let time = 0;
  const limiter = createLimiter({ perMinute: 2, perDay: 4, now: () => time });
  assert.deepEqual([1, 2, 3].map(() => limiter.take("a")), [true, true, false]);
  time = 61_000;
  assert.deepEqual([1, 2, 3].map(() => limiter.take("b")), [true, true, false]);
  assert.equal(limiter.take("c"), false);
  time = 86_400_000;
  assert.equal(limiter.take("c"), true);
});
