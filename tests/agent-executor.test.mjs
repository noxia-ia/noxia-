import test from "node:test";
import assert from "node:assert/strict";
import { executeAgentPlan, MAX_AGENT_PARALLELISM } from "../src/lib/ai/orchestration/agent-executor.ts";

const task = (id, kind, dependsOn = [], permission = "read", risk = "low") =>
  ({ id, title: id, kind, dependsOn, permission, risk });
const plan = (tasks) => ({ version: 1, tasks });
const handlers = new Map([
  ["research", { kind: "research", execute: async (t) => ({ task: t.id, value: 2 }) }],
  ["synthesis", { kind: "synthesis", execute: async (t, ctx) => ({ from: ctx.dependencies.research_a.value + ctx.dependencies.research_b.value }) }],
]);

test("executes independent tasks and then their dependent synthesis", async () => {
  const result = await executeAgentPlan({
    plan: plan([task("research_a", "research"), task("research_b", "research"), task("summary", "synthesis", ["research_a", "research_b"])]),
    handlers, userId: "user-1",
  });
  assert.equal(result.status, "completed");
  assert.equal(result.outputs.summary.from, 4);
});
test("does not start write or high-risk tasks without trusted approval", async () => {
  let called = false;
  const writeHandlers = new Map([["publish", { kind: "publish", execute: async () => { called = true; return { ok: true }; } }]]);
  const result = await executeAgentPlan({ plan: plan([task("publish", "publish", [], "write")]), handlers: writeHandlers, userId: "u" });
  assert.equal(result.status, "approval_required");
  assert.equal(called, false);
});
test("fails closed for unknown task handlers and invalid plans", async () => {
  const missing = await executeAgentPlan({ plan: plan([task("x", "shell")]), handlers, userId: "u" });
  assert.equal(missing.status, "failed");
  const malformed = await executeAgentPlan({ plan: { version: 9, tasks: [] }, handlers, userId: "u" });
  assert.equal(malformed.status, "failed");
});
test("does not execute later waves after a task fails", async () => {
  let synthesisCalled = false;
  const failingHandlers = new Map([
    ["research", { kind: "research", execute: async () => { throw new Error("offline"); } }],
    ["synthesis", { kind: "synthesis", execute: async () => { synthesisCalled = true; return {}; } }],
  ]);
  const result = await executeAgentPlan({
    plan: plan([task("research_a", "research"), task("summary", "synthesis", ["research_a"])]),
    handlers: failingHandlers, userId: "u",
  });
  assert.equal(result.status, "failed");
  assert.equal(synthesisCalled, false);
});
test("bounds concurrency and validates task outputs", async () => {
  assert.equal(MAX_AGENT_PARALLELISM, 3);
  const badHandlers = new Map([["research", { kind: "research", execute: async () => ({ value: BigInt(1) }) }]]);
  const result = await executeAgentPlan({ plan: plan([task("x", "research")]), handlers: badHandlers, userId: "u" });
  assert.equal(result.status, "failed");
});
