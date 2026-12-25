import type { AyureLeadRole } from "../db/ayure-leads";

const roles = new Set<AyureLeadRole>(["buyer", "owner", "investor", "operator", "service_provider"]);
export const MAX_JOIN_BODY_BYTES = 16_384;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_GOAL_LENGTH = 2_000;
const INVALID_JSON = "Invalid JSON body.";
const INVALID_FIELDS = "Choose a role and provide a valid name, email, and concise description of what you want to make happen.";
const TOO_LARGE = "Request body is too large.";

type JoinInput = { role: AyureLeadRole; name: string; email: string; goal: string };
type JoinInputResult =
  | { ok: true; data: JoinInput }
  | { ok: false; status: 400 | 413; error: string };

function failure(status: 400 | 413, error: string): JoinInputResult {
  return { ok: false, status, error };
}

function validEmail(value: string) {
  return value.length <= MAX_EMAIL_LENGTH && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function readAyureJoinInput(request: Request): Promise<JoinInputResult> {
  const declared = request.headers.get("content-length");
  if (declared !== null) {
    if (!/^\d+$/.test(declared)) return failure(400, INVALID_JSON);
    if (Number(declared) > MAX_JOIN_BODY_BYTES) return failure(413, TOO_LARGE);
  }
  const reader = request.body?.getReader();
  if (!reader) return failure(400, INVALID_JSON);
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  let payload: unknown;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > MAX_JOIN_BODY_BYTES) {
        void reader.cancel().catch(() => undefined);
        return failure(413, TOO_LARGE);
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    body += decoder.decode();
    payload = JSON.parse(body);
  } catch {
    void reader.cancel().catch(() => undefined);
    return failure(400, INVALID_JSON);
  } finally {
    reader.releaseLock();
  }

  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    return failure(400, INVALID_JSON);
  }
  const fields = payload as Record<string, unknown>;
  if (typeof fields.role !== "string" || typeof fields.name !== "string" ||
      typeof fields.email !== "string" || typeof fields.goal !== "string") {
    return failure(400, INVALID_FIELDS);
  }
  const role = fields.role.trim();
  const name = fields.name.trim();
  const email = fields.email.trim().toLowerCase();
  const goal = fields.goal.trim();
  if (!roles.has(role as AyureLeadRole) || name.length < 2 || name.length > MAX_NAME_LENGTH ||
      !validEmail(email) || goal.length < 8 || goal.length > MAX_GOAL_LENGTH) {
    return failure(400, INVALID_FIELDS);
  }
  return { ok: true, data: { role: role as AyureLeadRole, name, email, goal } };
}
