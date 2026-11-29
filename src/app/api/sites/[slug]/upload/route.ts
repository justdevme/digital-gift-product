import { NextRequest, NextResponse } from "next/server";
import { requireOwner } from "@/lib/session";
import { checkUpload, createSignedUpload } from "@/lib/storage";
import { isSupabaseConfigured } from "@/lib/supabase";

/**
 * Step 1 of an upload. The client sends { contentType, size }; we validate and, on
 * Supabase, hand back a signed URL so the file goes browser → Storage directly.
 * (Serverless functions cap request bodies at ~4.5MB, far below a 50MB video.)
 * Locally there is no Storage, so the client falls back to POST .../upload/file.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const owner = await requireOwner(slug);
  if ("response" in owner) return owner.response;

  const body = await req.json().catch(() => null);
  const check = checkUpload(body?.contentType, body?.size);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ mode: "server", type: check.kind });
  }

  const { uploadUrl, publicUrl } = await createSignedUpload(slug, check.ext);
  return NextResponse.json({ mode: "direct", uploadUrl, url: publicUrl, type: check.kind });
}
