export const JUSSPAY_VERSION_URL: 'https://jusspay.jussco.company/v1/version';
export type JussPayProbeResult = {
  provider: 'JussPay';
  mode: 'read_only';
  ayureCheckout: 'not_connected';
  ayureEntitlements: 'not_connected';
  ayurePaymentsEnabled: false;
  sourceStatus: 'unverified' | 'version_observed';
  releaseSha: string | null;
};
export function probeJussPayVersion(fetchImpl?: typeof fetch): Promise<JussPayProbeResult>;
