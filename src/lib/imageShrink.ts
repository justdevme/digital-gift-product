const MAX_SIDE = 2400;
const SKIP_BELOW_BYTES = 1.2 * 1024 * 1024;
const SHRINKABLE = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * Phone photos are often 5–12MB. Pages show them at most a few hundred CSS pixels wide, so
 * downscale to 2400px and re-encode as JPEG before uploading. Small files, GIFs (could be
 * animated) and formats the browser can't decode (HEIC) are returned unchanged.
 */
export async function shrinkImageIfNeeded(file: File): Promise<File> {
  if (!SHRINKABLE.has(file.type) || file.size < SKIP_BELOW_BYTES) return file;
  if (typeof createImageBitmap !== "function") return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    // JPEG has no alpha; paint white so transparent PNG areas don't turn black.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.88)
    );
    if (!blob || blob.size >= file.size) return file;

    const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], name, { type: "image/jpeg" });
  } catch {
    return file;
  }
}
