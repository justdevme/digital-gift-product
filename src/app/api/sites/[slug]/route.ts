import { NextRequest, NextResponse } from "next/server";
import { requireOwner } from "@/lib/session";
import { getSite, toPublicSite, updateSite } from "@/lib/store";
import { parseSitePatch } from "@/lib/validate";

const MAX_BODY_BYTES = 512 * 1024;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const site = await getSite(slug);
  if (!site) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json(toPublicSite(site));
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const owner = await requireOwner(slug);
  if ("response" in owner) return owner.response;

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "too_large" }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = parseSitePatch(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: "invalid_data", detail: parsed.error }, { status: 400 });
  }

  const updated = await updateSite(slug, parsed.value);
  if (!updated) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json(toPublicSite(updated));
}
