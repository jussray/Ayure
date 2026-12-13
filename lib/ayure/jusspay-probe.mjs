// AYURE -> JussPay: source-only readback. Never checkout/identity/payment authority.
export const JUSSPAY_VERSION_URL = 'https://jusspay.jussco.company/v1/version';
const MAX_VERSION_BYTES = 4096;
const BOUNDARY = Object.freeze({
  provider: 'JussPay',
  mode: 'read_only',
  ayureCheckout: 'not_connected',
  ayureEntitlements: 'not_connected',
  ayurePaymentsEnabled: false,
});
const unavailable = () => ({ ...BOUNDARY, sourceStatus: 'unverified', releaseSha: null });

export async function probeJussPayVersion(fetchImpl = fetch) {
  let reader;
  try {
    const response = await fetchImpl(JUSSPAY_VERSION_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (response.status !== 200 || response.redirected ||
        (response.url && response.url !== JUSSPAY_VERSION_URL) || !/^application\/json(?:;|$)/i.test(response.headers.get('content-type')?.trim() || '')) {
      if (response.body) void response.body.cancel().catch(() => {});
      return unavailable();
    }
    if (Number(response.headers.get('content-length') || 0) > MAX_VERSION_BYTES) {
      if (response.body) void response.body.cancel().catch(() => {});
      return unavailable();
    }
    if (!response.body) return unavailable();
    reader = response.body.getReader();
    const buffer = new Uint8Array(MAX_VERSION_BYTES);
    let length = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > MAX_VERSION_BYTES - length) {
        void reader.cancel().catch(() => {});
        return unavailable();
      }
      buffer.set(value, length);
      length += value.byteLength;
    }
    const payload = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, length)));
    if (!payload || typeof payload !== 'object' || payload.ok !== true || payload.service !== 'JussPay' ||
        typeof payload.sha !== 'string' || !/^[a-f0-9]{40}$/.test(payload.sha)) {
      return unavailable();
    }
    return { ...BOUNDARY, sourceStatus: 'version_observed', releaseSha: payload.sha };
  } catch {
    return unavailable();
  } finally {
    reader?.releaseLock();
  }
}
