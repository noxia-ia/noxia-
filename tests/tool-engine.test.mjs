import test from "node:test";
import assert from "node:assert/strict";
import { createToolRegistry, executeRegisteredTool } from "../src/lib/ai/orchestration/tool-engine.ts";

const readTool = {
  id: "notes.search", permission: "read", risk: "low",
  validate: (input) => !!input && typeof input === "object" && typeof input.query === "string",
  execute: async (input, context) => ({ query: input.query, owner: context.userId }),
};
const writeTool = {
  id: "notes.create", permission: "write", risk: "low",
  validate: (input) => !!input && typeof input === "object" && typeof input.title === "string",
  execute: async (input) => ({ created: input.title }),
};

test("executes only explicitly registered tools with validated JSON input", async () => {
  const registry = createToolRegistry([readTool]);
  const result = await executeRegisteredTool({ registry, toolId: "notes.search", input: { query: "GLADYS" }, userId: "user-1" });
  assert.deepEqual(result, { ok: true, toolId: "notes.search", output: { query: "GLADYS", owner: "user-1" } });
});
test("unknown tools and invalid input are rejected", async () => {
  const registry = createToolRegistry([readTool]);
  assert.deepEqual(await executeRegisteredTool({ registry, toolId: "shell.exec", input: {}, userId: "u" }), { ok: false, code: "TOOL_NOT_FOUND" });
  assert.deepEqual(await executeRegisteredTool({ registry, toolId: "notes.search", input: { query: 7 }, userId: "u" }), { ok: false, code: "INVALID_INPUT" });
});
test("write or high-risk actions require trusted explicit approval", async () => {
  const registry = createToolRegistry([writeTool]);
  assert.deepEqual(await executeRegisteredTool({ registry, toolId: "notes.create", input: { title: "A" }, userId: "u" }), { ok: false, code: "APPROVAL_REQUIRED" });
  assert.equal((await executeRegisteredTool({ registry, toolId: "notes.create", input: { title: "A" }, userId: "u", approved: true })).ok, true);
});
test("rejects non-JSON values and oversized inputs", async () => {
  const registry = createToolRegistry([readTool]);
  assert.deepEqual(await executeRegisteredTool({ registry, toolId: "notes.search", input: { query: "x", extra: BigInt(1) }, userId: "u" }), { ok: false, code: "INVALID_INPUT" });
  assert.deepEqual(await executeRegisteredTool({ registry, toolId: "notes.search", input: { query: "x".repeat(17000) }, userId: "u" }), { ok: false, code: "INVALID_INPUT" });
});
test("rejects duplicate IDs and malformed definitions", () => {
  assert.throws(() => createToolRegistry([readTool, readTool]));
  assert.throws(() => createToolRegistry([{ ...readTool, id: "bad id" }]));
});
test("times out a tool instead of waiting forever", async () => {
  const slow = { ...readTool, timeoutMs: 100, execute: async () => new Promise(() => {}) };
  const result = await executeRegisteredTool({ registry: createToolRegistry([slow]), toolId: "notes.search", input: { query: "x" }, userId: "u" });
  assert.deepEqual(result, { ok: false, code: "TOOL_TIMEOUT" });
});

test("propagates caller cancellation to a running tool", async () => {
  const parent = new AbortController();
  let receivedSignal;
  const slow = {
    ...readTool,
    execute: async (_input, context) => {
      receivedSignal = context.signal;
      return new Promise(() => {});
    },
  };
  const pending = executeRegisteredTool({
    registry: createToolRegistry([slow]),
    toolId: "notes.search",
    input: { query: "cancel me" },
    userId: "u",
    signal: parent.signal,
  });
  await new Promise(resolve => setTimeout(resolve, 10));
  parent.abort();
  const result = await pending;
  assert.deepEqual(result, { ok: false, code: "TOOL_ABORTED" });
  assert.equal(receivedSignal.aborted, true);
});
