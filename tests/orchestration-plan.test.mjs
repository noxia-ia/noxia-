import test from "node:test";
import assert from "node:assert/strict";
import { buildExecutionWaves, validateProposedPlan } from "../src/lib/ai/orchestration/plan.ts";

const task = (id, dependsOn = [], permission = "read", risk = "low") => ({
  id, title: id, kind: "research", dependsOn, permission, risk,
});

test("accepts a bounded DAG and schedules independent tasks together", () => {
  const result = validateProposedPlan({
    version: 1,
    tasks: [task("research_a"), task("research_b"), task("synthesis", ["research_a", "research_b"])],
  });
  assert.equal(result.ok, true);
  if (result.ok) assert.deepEqual(result.waves, [["research_a", "research_b"], ["synthesis"]]);
});

test("requires explicit approval for writes or high-risk tasks", () => {
  const result = validateProposedPlan({ version: 1, tasks: [task("publish", [], "write")] });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.requiresApproval, true);
});

test("rejects duplicate IDs, unknown dependencies, cycles and oversized plans", () => {
  assert.equal(validateProposedPlan({ version: 1, tasks: [task("same"), task("same")] }).ok, false);
  assert.equal(validateProposedPlan({ version: 1, tasks: [task("one", ["missing"])] }).ok, false);
  assert.equal(validateProposedPlan({ version: 1, tasks: [task("one", ["two"]), task("two", ["one"])] }).ok, false);
  assert.equal(validateProposedPlan({ version: 1, tasks: Array.from({ length: 9 }, (_, i) => task(`task_${i}`)) }).ok, false);
});

test("does not treat malformed permission or risk as safe", () => {
  assert.equal(validateProposedPlan({ version: 1, tasks: [{ ...task("x"), permission: "admin" }] }).ok, false);
  assert.equal(validateProposedPlan({ version: 1, tasks: [{ ...task("x"), risk: "unknown" }] }).ok, false);
});

test("returns null for cyclic direct scheduler input", () => {
  assert.equal(buildExecutionWaves([task("a", ["b"]), task("b", ["a"])]), null);
});
