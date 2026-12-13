import test from 'node:test';
import assert from 'node:assert/strict';
import { probeJussPayVersion, JUSSPAY_VERSION_URL } from '../lib/ayure/jusspay-probe.mjs';

const SHA = 'a'.repeat(40);
const jsonResponse = (body, status = 200, type = 'application/json') => new Response(JSON.stringify(body), { status, headers: { 'content-type': type } });

function assertNoMoneyAuthority(result) {
  assert.equal(result.provider, 'JussPay');
  assert.equal(result.mode, 'read_only');
  assert.equal(result.ayureCheckout, 'not_connected');
  assert.equal(result.ayureEntitlements, 'not_connected');
  assert.equal(result.ayurePaymentsEnabled, false);
}

test('reads only the fixed first-party JussPay version endpoint, with no browser identity', async () => {
  let called = 0;
  const result = await probeJussPayVersion(async (url, options) => {
    called++;
    assert.equal(url, 'https://jusspay.jussco.company/v1/version');
    assert.equal(url, JUSSPAY_VERSION_URL);
    assert.equal(options.method, 'GET');
    assert.equal(options.redirect, 'error');
    assert.equal(options.cache, 'no-store');
    assert.equal(options.headers.Accept, 'application/json');
    assert.ok(options.signal instanceof AbortSignal);
    assert.deepEqual(Object.keys(options.headers), ['Accept']);
    return jsonResponse({ service: 'JussPay', ok: true, sha: SHA });
  });
  assert.equal(called, 1);
  assert.equal(result.sourceStatus, 'version_observed');
  assert.equal(result.releaseSha, SHA);
  assertNoMoneyAuthority(result);
});

test('Cloudflare Access HTML is verification unavailable, never a successful integration', async () => {
  for (const status of [200, 401, 403]) {
    const result = await probeJussPayVersion(async () => new Response('<title>Error · Cloudflare Access</title>', { status, headers: { 'content-type': 'text/html' } }));
    assert.equal(result.sourceStatus, 'unverified');
    assert.equal(result.releaseSha, null);
    assertNoMoneyAuthority(result);
  }
});

test('empty, invalid, or mismatched version JSON never establishes provider identity', async () => {
  const bad = [null, {}, { service: 'FakePay', sha: SHA }, { service: 'JussPay', sha: 'deadbeef' }, { service: 'JussPay', sha: 'g'.repeat(40) }, { service: 'JussPay', sha: SHA, ok: false }];
  for (const payload of bad) {
    const result = await probeJussPayVersion(async () => jsonResponse(payload));
    assert.equal(result.sourceStatus, 'unverified');
    assertNoMoneyAuthority(result);
  }
});

test('network, timeout, invalid JSON and non-2xx failures do not expose provider errors', async () => {
  const broken = [
    async () => { throw new Error('private bearer token must not leak'); },
    async () => new Response('{broken', { headers: { 'content-type': 'application/json' } }),
    async () => jsonResponse({ service: 'JussPay', ok: true, sha: SHA }, 503)
  ];
  for (const f of broken) {
    const result = await probeJussPayVersion(f);
    assert.equal(result.sourceStatus, 'unverified');
    assert.equal(JSON.stringify(result).includes('private bearer'), false);
    assertNoMoneyAuthority(result);
  }
});

test('observed JussPay source is not checkout readiness, payment evidence, or authorization', async () => {
  const result = await probeJussPayVersion(async () => jsonResponse({ service: 'JussPay', ok: true, sha: SHA, charges_enabled: true, checkoutUrl: 'https://evil.invalid' }));
  assert.equal(result.sourceStatus, 'version_observed');
  assert.equal('checkoutUrl' in result, false);
  assert.equal('charges_enabled' in result, false);
  assertNoMoneyAuthority(result);
});

test('the version receipt requires a complete HTTP 200 response', async () => {
  for (const code of [201, 202, 206]) {
    const outcome = await probeJussPayVersion(async () => jsonResponse({ service: 'JussPay', ok: true, sha: SHA }, code));
    assert.equal(outcome.sourceStatus, 'unverified');
    assertNoMoneyAuthority(outcome);
  }
});

test('valid-looking version receipts exceeding the version-response budget are not accepted', async () => {
  const body = { service: 'JussPay', ok: true, sha: SHA, metadata: 'a'.repeat(4096) };
  const outcome = await probeJussPayVersion(async () => jsonResponse(body));
  assert.equal(outcome.sourceStatus, 'unverified');
  assertNoMoneyAuthority(outcome);
});

test('a valid response split across stream chunks still produces the same source-only receipt', async () => {
  const encoded = new TextEncoder().encode(JSON.stringify({ service: 'JussPay', ok: true, sha: SHA }));
  const stream = new ReadableStream({ start(controller) {
    controller.enqueue(encoded.slice(0, 19));
    controller.enqueue(encoded.slice(19));
    controller.close();
  } });
  const outcome = await probeJussPayVersion(async () => new Response(stream, { headers: { 'content-type': 'application/json' } }));
  assert.equal(outcome.sourceStatus, 'version_observed');
  assert.equal(outcome.releaseSha, SHA);
  assertNoMoneyAuthority(outcome);
});
