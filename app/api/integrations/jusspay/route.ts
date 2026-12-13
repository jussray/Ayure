import { NextResponse } from 'next/server';
import { probeJussPayVersion } from '../../../../lib/ayure/jusspay-probe.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// No incoming identity headers or cookies cross this server-to-server boundary.
export async function GET() {
  const status = await probeJussPayVersion();
  return NextResponse.json(status, {
    status: 200,
    headers: { 'Cache-Control': 'private, no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' },
  });
}
