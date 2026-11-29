import { NextRequest, NextResponse } from "next/server";
import { adminConfigured, isAdmin } from "@/lib/admin";
import { generatePasscode, hashPasscode } from "@/lib/auth";
import { replacePasscode } from "@/lib/store";

/** Operator-only: issues a fresh passcode (and signs the customer out). Returned once, never stored in clear. */
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (!adminConfigured()) return NextResponse.json({ error: "admin_disabled" }, { status: 503 });
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { slug } = await params;
  const passcode = generatePasscode();
  const ok = await replacePasscode(slug, hashPasscode(passcode));
  if (!ok) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ slug, passcode });
}
