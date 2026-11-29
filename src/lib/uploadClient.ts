import { shrinkImageIfNeeded } from "./imageShrink";

export type UploadResult = { url: string; type: "image" | "video" | "audio" };

export class UploadError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

export function uploadErrorMessage(code: string): string {
  switch (code) {
    case "too_large":
      return "File quá lớn (ảnh tối đa 5MB, video tối đa 50MB, âm thanh tối đa 15MB).";
    case "invalid_type":
      return "Định dạng file này chưa được hỗ trợ (dùng JPG, PNG, WebP, MP4, MP3...).";
    case "unauthorized":
      return "Phiên đăng nhập đã hết hạn, hãy tải lại trang và nhập passcode lại.";
    default:
      return "Không upload được, thử lại nhé.";
  }
}

async function errorCode(res: Response): Promise<string> {
  const body = await res.json().catch(() => null);
  return typeof body?.error === "string" ? body.error : "upload_failed";
}

/**
 * Uploads a file for a site. On production the file goes straight from the browser to
 * Supabase Storage via a signed URL; locally it is posted to the dev server instead.
 */
export async function uploadFile(slug: string, original: File): Promise<UploadResult> {
  const file = await shrinkImageIfNeeded(original);
  const sign = await fetch(`/api/sites/${slug}/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contentType: file.type, size: file.size }),
  });
  if (!sign.ok) throw new UploadError(await errorCode(sign));
  const plan = await sign.json();

  if (plan.mode === "direct") {
    const put = await fetch(plan.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
        "cache-control": "max-age=31536000",
        "x-upsert": "false",
      },
      body: file,
    });
    if (!put.ok) throw new UploadError("upload_failed");
    return { url: plan.url, type: plan.type };
  }

  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`/api/sites/${slug}/upload/file`, { method: "POST", body: form });
  if (!res.ok) throw new UploadError(await errorCode(res));
  return res.json();
}
