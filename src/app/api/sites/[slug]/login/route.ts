import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, hashSessionToken, verifyPasscode } from "@/lib/auth";
import { SESSION_MAX_AGE, sessionCookieName } from "@/lib/session";
import { getSite, isLockedOut, LOCKOUT_MINUTES, recordLoginFailure, startSession } from "@/lib/store";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const site = await getSite(slug);
  if (!site) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (isLockedOut(site)) {
    return NextResponse.json(
      { error: "locked", minutes: LOCKOUT_MINUTES },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const passcode = typeof body?.passcode === "string" ? body.passcode : "";
  if (!passcode || passcode.length > 100 || !verifyPasscode(passcode, site.passcodeHash)) {
    await recordLoginFailure(site);
    return NextResponse.json({ error: "invalid_passcode" }, { status: 401 });
  }

  const token = createSessionToken();
  await startSession(slug, hashSessionToken(token));

  (await cookies()).set(sessionCookieName(slug), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  return NextResponse.json({ ok: true });
}
