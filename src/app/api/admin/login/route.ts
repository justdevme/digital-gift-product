import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_MAX_AGE,
  adminConfigured,
  adminCookieValue,
  isAdmin,
  secretMatches,
} from "@/lib/admin";

// Failed attempts are throttled per server instance; the secret is 64 hex chars, so this
// is only a speed bump against casual guessing, not the real defence.
const failures = new Map<string, { count: number; until: number }>();
const MAX_FAILURES = 8;
const BLOCK_MS = 10 * 60_000;

function clientKey(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function GET() {
  return NextResponse.json({ configured: adminConfigured(), authed: await isAdmin() });
}

export async function POST(req: NextRequest) {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "admin_disabled" }, { status: 503 });
  }

  const key = clientKey(req);
  const state = failures.get(key);
  if (state && state.until > Date.now()) {
    return NextResponse.json({ error: "locked" }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const secret = typeof body?.secret === "string" ? body.secret : "";
  if (!secretMatches(secret)) {
    const count = (state?.count ?? 0) + 1;
    failures.set(key, { count, until: count >= MAX_FAILURES ? Date.now() + BLOCK_MS : 0 });
    return NextResponse.json({ error: "invalid_secret" }, { status: 401 });
  }

  failures.delete(key);
  (await cookies()).set(ADMIN_COOKIE, adminCookieValue(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_COOKIE_MAX_AGE,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete(ADMIN_COOKIE);
  return NextResponse.json({ ok: true });
}
