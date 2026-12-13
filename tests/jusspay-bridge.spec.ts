import { expect, test } from '@playwright/test';

test('AYURE JussPay status is read-only even if provider version is reachable', async ({ request }) => {
  const response = await request.get('/api/integrations/jusspay');
  expect(response.status()).toBe(200);
  expect(response.headers()['cache-control']).toContain('no-store');
  const state = await response.json();
  expect(state.provider).toBe('JussPay');
  expect(state.mode).toBe('read_only');
  expect(['unverified', 'version_observed']).toContain(state.sourceStatus);
  expect(state.ayureCheckout).toBe('not_connected');
  expect(state.ayureEntitlements).toBe('not_connected');
  expect(state.ayurePaymentsEnabled).toBe(false);
  expect(state).not.toHaveProperty('checkoutUrl');
  expect(state).not.toHaveProperty('accessToken');
});

test('AYURE JussPay status does not accept payment-creating POST requests', async ({ request }) => {
  const response = await request.post('/api/integrations/jusspay', {
    data: { product: 'ayure', priceId: 'price_forged' },
  });
  expect(response.status()).toBe(405);
});
