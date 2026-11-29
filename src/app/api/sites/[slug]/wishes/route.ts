import { NextRequest, NextResponse } from "next/server";
import { getSite, updateSite } from "@/lib/store";
import { MAX_WISHES, MAX_WISH_LENGTH, type Wish } from "@/lib/types";

// Public endpoint: anyone with the link can pin a wish. Best-effort per-IP throttle (resets on restart).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function throttled(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const raw = await req.text();
  if (raw.length > 2048) return NextResponse.json({ error: "too_large" }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const text = typeof b.text === "string" ? b.text.trim().replace(/\s+/g, " ") : "";
  const from = typeof b.from === "string" ? b.from.trim().slice(0, 30) : "";
  if (!text) return NextResponse.json({ error: "empty" }, { status: 400 });
  if (text.length > MAX_WISH_LENGTH) return NextResponse.json({ error: "too_long" }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (throttled(`${slug}:${ip}`)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const site = await getSite(slug);
  if (!site) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (site.templateId !== "giang-sinh") return NextResponse.json({ error: "unsupported" }, { status: 400 });

  const current = site.wishes ?? [];
  if (current.length >= MAX_WISHES) return NextResponse.json({ error: "full" }, { status: 409 });

  const wish: Wish = { id: crypto.randomUUID(), text, ...(from ? { from } : {}) };
  const updated = await updateSite(slug, { wishes: [...current, wish] });
  if (!updated) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ wish, count: updated.wishes?.length ?? current.length + 1 });
}
