import { NextRequest, NextResponse } from "next/server";
import { adminConfigured, isAdmin } from "@/lib/admin";
import { generatePasscode, hashPasscode } from "@/lib/auth";
import { defaultContent } from "@/lib/siteDefaults";
import { createSite, listSites } from "@/lib/store";
import { isKnownTemplate } from "@/lib/templates";
import { isValidSlug } from "@/lib/validate";

async function guard(): Promise<NextResponse | null> {
  if (!adminConfigured()) return NextResponse.json({ error: "admin_disabled" }, { status: 503 });
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return null;
}

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return NextResponse.json({ sites: await listSites() });
}

/**
 * Operator-only: creates a customer site and returns the one-time passcode.
 * Accepts the admin cookie (the /admin page) or `Authorization: Bearer $ADMIN_SECRET` (curl).
 * The passcode is stored only hashed, so it can't be shown again — hand it to the customer now,
 * or reset it later from /admin.
 */
export async function POST(req: NextRequest) {
  const denied = await guard();
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const slug = body?.slug;
  const templateId = body?.templateId;
  const coupleNames = typeof body?.coupleNames === "string" ? body.coupleNames.trim() : "";

  if (!isValidSlug(slug)) {
    return NextResponse.json(
      { error: "invalid_slug", detail: "3-40 chars: a-z, 0-9, single hyphens" },
      { status: 400 }
    );
  }
  if (!isKnownTemplate(templateId)) {
    return NextResponse.json({ error: "invalid_template" }, { status: 400 });
  }
  if (!coupleNames || coupleNames.length > 80) {
    return NextResponse.json({ error: "invalid_couple_names" }, { status: 400 });
  }

  const passcode = generatePasscode();
  const created = await createSite({
    slug,
    templateId,
    passcodeHash: hashPasscode(passcode),
    content: defaultContent(templateId, coupleNames),
  });
  if (!created) {
    return NextResponse.json({ error: "slug_taken" }, { status: 409 });
  }

  return NextResponse.json(
    { slug, templateId, passcode, sitePath: `/site/${slug}`, managePath: `/site/${slug}/manage` },
    { status: 201 }
  );
}
