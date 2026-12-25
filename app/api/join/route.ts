import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { insertAyureLead } from "../../../lib/db/ayure-leads";
import { isDatabaseConfigured } from "../../../lib/db/cloudflare-d1";

import { readAyureJoinInput } from "../../../lib/ayure/join-input";

export async function POST(request: Request) {
  const input = await readAyureJoinInput(request);
  if (!input.ok) {
    return NextResponse.json({ error: input.error }, { status: input.status });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "AYURE applications are not connected to storage yet.", code: "backend_not_configured" },
      { status: 503 },
    );
  }

  const receipt = `ayure-join-${randomUUID()}`;

  try {
    const persisted = await insertAyureLead({
      ...input.data,
      receipt,
    });

    return NextResponse.json({ ok: true, receipt: persisted.receipt });
  } catch {
    return NextResponse.json(
      { error: "We could not save your application. Please try again.", code: "storage_error" },
      { status: 502 },
    );
  }
}
