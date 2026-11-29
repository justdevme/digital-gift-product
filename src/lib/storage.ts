import { randomUUID } from "crypto";
import { getSupabase, UPLOAD_BUCKET } from "./supabase";

export type MediaKind = "image" | "video" | "audio";

// Extension comes from the MIME type, never from the user-supplied filename.
const MIME_EXT: Record<string, { ext: string; kind: MediaKind }> = {
  "image/jpeg": { ext: "jpg", kind: "image" },
  "image/png": { ext: "png", kind: "image" },
  "image/webp": { ext: "webp", kind: "image" },
  "image/gif": { ext: "gif", kind: "image" },
  "image/avif": { ext: "avif", kind: "image" },
  "image/heic": { ext: "heic", kind: "image" },
  "video/mp4": { ext: "mp4", kind: "video" },
  "video/webm": { ext: "webm", kind: "video" },
  "video/quicktime": { ext: "mov", kind: "video" },
  "audio/mpeg": { ext: "mp3", kind: "audio" },
  "audio/mp4": { ext: "m4a", kind: "audio" },
  "audio/aac": { ext: "aac", kind: "audio" },
  "audio/wav": { ext: "wav", kind: "audio" },
  "audio/webm": { ext: "weba", kind: "audio" },
  "audio/ogg": { ext: "ogg", kind: "audio" },
};

const MB = 1024 * 1024;
export const MAX_BYTES: Record<MediaKind, number> = {
  image: 5 * MB,
  video: 50 * MB,
  audio: 15 * MB,
};

export type UploadCheck =
  | { ok: true; kind: MediaKind; ext: string }
  | { ok: false; error: "invalid_type" | "too_large" | "invalid_size" };

export function checkUpload(contentType: unknown, size: unknown): UploadCheck {
  const info = typeof contentType === "string" ? MIME_EXT[contentType.toLowerCase()] : undefined;
  if (!info) return { ok: false, error: "invalid_type" };
  if (typeof size !== "number" || !Number.isFinite(size) || size <= 0) {
    return { ok: false, error: "invalid_size" };
  }
  if (size > MAX_BYTES[info.kind]) return { ok: false, error: "too_large" };
  return { ok: true, kind: info.kind, ext: info.ext };
}

export type SignedUpload = {
  uploadUrl: string;
  /** Public URL the file will be reachable at once the upload finishes. */
  publicUrl: string;
};

/** Issues a short-lived URL the browser can PUT the file to directly. */
export async function createSignedUpload(slug: string, ext: string): Promise<SignedUpload> {
  const objectPath = `${slug}/${randomUUID()}.${ext}`;
  const bucket = getSupabase().storage.from(UPLOAD_BUCKET);
  const { data, error } = await bucket.createSignedUploadUrl(objectPath);
  if (error || !data) throw new Error(`createSignedUploadUrl failed: ${error?.message}`);
  const { data: pub } = bucket.getPublicUrl(objectPath);
  return { uploadUrl: data.signedUrl, publicUrl: pub.publicUrl };
}
