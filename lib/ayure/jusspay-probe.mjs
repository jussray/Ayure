// AYURE -> JussPay: source-only readback. Never checkout/identity/payment authority.
export const JUSSPAY_VERSION_URL = 'https://jusspay.jussco.company/v1/version';
const BOUNDARY = Object.freeze({
  provider: 'JussPay',
  mode: 'read_only',
  ayureCheckout: 'not_connected',
  ayureEntitlements: 'not_connected',
  ayurePaymentsEnabled: false,
});
const unavailable = () => ({ ...BOUNDARY, sourceStatus: 'unverified', releaseSha: null });

export async function probeJussPayVersion(fetchImpl = fetch) {
  try {
    const response = await fetchImpl(JUSSPAY_VERSION_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok || !/^application\/json(?:;|$)/i.test(response.headers.get('content-type')?.trim() || '')) {
      return unavailable();
    }
    const payload = await response.json();
    if (!payload || typeof payload !== 'object' || payload.ok !== true || payload.service !== 'JussPay' ||
        typeof payload.sha !== 'string' || !/^[a-f0-9]{40}$/.test(payload.sha)) {
      return unavailable();
    }
    return { ...BOUNDARY, sourceStatus: 'version_observed', releaseSha: payload.sha };
  } catch {
    return unavailable();
  }
}
