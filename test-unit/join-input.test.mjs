import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { MAX_JOIN_BODY_BYTES } from "../lib/ayure/join-input.ts";

// Execute the actual route with synthetic NextResponse and D1 boundaries only.
// No local or provider database is connected.
const routeUrl = new URL("../app/api/join/route.ts", import.meta.url);
const parserUrl = new URL("../lib/ayure/join-input.ts", import.meta.url).href;
const calls = [];
let configured = true, failStorage = false;
globalThis.__ayureJoinFixture = {
  NextResponse: { json: (value, init) => Response.json(value, init) },
  isDatabaseConfigured: () => configured,
  insertAyureLead: async (input) => {
    calls.push(input);
    if (failStorage) throw new Error("synthetic storage failure");
    return { receipt: input.receipt };
  },
};
const source = stripTypeScriptTypes(readFileSync(routeUrl, "utf8"), { mode: "strip" })
  .replace('import { NextResponse } from "next/server";', "const { NextResponse } = globalThis.__ayureJoinFixture;")
  .replace('import { insertAyureLead } from "../../../lib/db/ayure-leads";', "const { insertAyureLead } = globalThis.__ayureJoinFixture;")
  .replace('import { isDatabaseConfigured } from "../../../lib/db/cloudflare-d1";', "const { isDatabaseConfigured } = globalThis.__ayureJoinFixture;")
  .replace('"../../../lib/ayure/join-input"', JSON.stringify(parserUrl));
const { POST } = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));
const valid = { role: "buyer", name: "Fixture Name", email: "FIXTURE@example.invalid", goal: "Synthetic fixture goal" };
const utf8 = x => new TextEncoder().encode(x);
function makeRequest(body, { headers = {}, chunkSize = 23, cancelled } = {}) {
  const bytes = typeof body === "string" ? utf8(body) : body;
  let offset = 0;
  return new Request("http://localhost/api/join", {
    method: "POST", headers, duplex: "half",
    body: new ReadableStream({
      pull(controller) {
        if (offset >= bytes.length) { controller.close(); return; }
        controller.enqueue(bytes.slice(offset, offset + chunkSize));
        offset += chunkSize;
      },
      cancel() { if (cancelled) cancelled.count++; },
    }),
  });
}

test("chunked input without Content-Length cannot exceed byte cap or reach storage", async () => {
  const cancelled = { count: 0 };
  const response = await POST(makeRequest(JSON.stringify({ ...valid, padding: "x".repeat(MAX_JOIN_BODY_BYTES + 512) }), { cancelled }));
  assert.equal(response.status, 413);
  assert.equal(cancelled.count, 1);
  assert.equal(calls.length, 0);
});
test("false short Content-Length and multibyte UTF-8 still enforce true byte cap", async () => {
  const body = JSON.stringify({ ...valid, padding: "é".repeat(MAX_JOIN_BODY_BYTES / 2) });
  assert.ok(utf8(body).length > MAX_JOIN_BODY_BYTES);
  assert.equal((await POST(makeRequest(body, { headers: { "content-length": "10" }, chunkSize: 1_024 }))).status, 413);
  assert.equal(calls.length, 0);
});
test("declared oversize rejects before acquiring body reader", async () => {
  const request = makeRequest(JSON.stringify(valid), { headers: { "content-length": String(MAX_JOIN_BODY_BYTES + 1) } });
  assert.equal((await POST(request)).status, 413);
  assert.equal(request.bodyUsed, false);
  assert.equal(calls.length, 0);
});
test("null, array, scalar, malformed JSON, non-string fields and invalid UTF-8 reject cleanly without storage", async () => {
  for (const body of ["null", "[]", "42", "{", JSON.stringify({ ...valid, role: 42 }), JSON.stringify({ ...valid, email: {} }), new Uint8Array([0xff])]) {
    const response = await POST(makeRequest(body));
    assert.equal(response.status, 400);
    assert.equal(calls.length, 0);
  }
});
test("valid input at exact byte limit is accepted, normalized and only receipt returned", async () => {
  const prefix = JSON.stringify({ ...valid, name: " Fixture Name ", goal: " Synthetic fixture goal ", padding: "" });
  const body = JSON.stringify({ ...JSON.parse(prefix), padding: "x".repeat(MAX_JOIN_BODY_BYTES - utf8(prefix).length) });
  assert.equal(utf8(body).length, MAX_JOIN_BODY_BYTES);
  const response = await POST(makeRequest(body));
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.deepEqual(Object.keys(data).sort(), ["ok", "receipt"]);
  assert.equal(data.ok, true);
  assert.match(data.receipt, /^ayure-join-/);
  assert.deepEqual(calls[0], { ...valid, email: valid.email.toLowerCase(), receipt: data.receipt });
});
test("missing backend and failed synthetic storage preserve existing 503/502 contract", async () => {
  configured = false;
  let result = await POST(makeRequest(JSON.stringify(valid)));
  assert.equal(result.status, 503);
  assert.equal((await result.json()).code, "backend_not_configured");
  assert.equal(calls.length, 1);
  configured = true;
  failStorage = true;
  result = await POST(makeRequest(JSON.stringify(valid)));
  assert.equal(result.status, 502);
  assert.equal((await result.json()).code, "storage_error");
  assert.equal(calls.length, 2);
});

// Run the discovery/privacy regressions through the existing native test lane.
import './discovery-directory.test.mjs';
