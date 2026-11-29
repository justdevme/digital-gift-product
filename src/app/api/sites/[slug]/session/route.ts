import { NextRequest, NextResponse } from "next/server";
import { canEdit } from "@/lib/session";
import { getSite } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const site = await getSite(slug);
  if (!site) {
    return NextResponse.json({ authed: false });
  }
  return NextResponse.json({ authed: await canEdit(site) });
}
