import { expect, test } from "@playwright/test";
import { POST } from "../app/api/stays/connections/route";

function streamedRequest(body: ReadableStream<Uint8Array>) {
  const init: RequestInit & { duplex: "half" } = {
    method: "POST",
    body,
    duplex: "half",
  };
  return new Request("https://example.test/api/stays/connections", init);
}

test("stay handler cancels oversized bodies without a content-length header", async () => {
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new Uint8Array(4097));
    },
    pull(controller) {
      controller.close();
    },
    cancel() {
      cancelled = true;
    },
  }, { highWaterMark: 0 });
  const request = streamedRequest(body);
  expect(request.headers.has("content-length")).toBe(false);
  const response = await POST(request);
  expect(response.status).toBe(413);
  expect(cancelled).toBe(true);
});

test("stay handler accepts exactly 4096 bytes with split UTF-8 characters", async () => {
  const location = "Montréal";
  const json = JSON.stringify({ location, guests: 2 });
  const encoder = new TextEncoder();
  const prefix = encoder.encode(json);
  const bytes = encoder.encode(json + " ".repeat(4096 - prefix.length));
  const split = bytes.indexOf(0xc3) + 1;
  expect(split).toBeGreaterThan(0);
  expect(bytes.byteLength).toBe(4096);
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(bytes.slice(0, split));
      controller.enqueue(bytes.slice(split));
      controller.close();
    },
  });
  const response = await POST(streamedRequest(body));
  expect(response.status).toBe(200);
  expect((await response.json()).search.location).toBe(location);
});
