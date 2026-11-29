import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { requireOwner } from "@/lib/session";
import { checkUpload } from "@/lib/storage";
import { isSupabaseConfigured } from "@/lib/supabase";

/** Local-development fallback: writes into public/uploads. Disabled once Supabase is configured. */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (isSupabaseConfigured()) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { slug } = await params;
  const owner = await requireOwner(slug);
  if ("response" in owner) return owner.response;

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "no_file" }, { status: 400 });
  }

  const check = checkUpload(file.type, file.size);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const filename = `${randomUUID()}.${check.ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", slug);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ url: `/uploads/${slug}/${filename}`, type: check.kind });
}
