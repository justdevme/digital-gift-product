// Builds src/app/opengraph-image.png (1200x630) from the Christmas intro artwork. Run: node scripts/make-og.mjs
import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const art = (f) => path.join(root, "public/christmas-intro", f);
const W = 1200;
const H = 630;

// painted night scene, cropped to the sky + trees, darkened on the left for text
const bg = await sharp(art("bg.webp"))
  .resize({ width: W, height: H, fit: "cover", position: "top" })
  .toBuffer();

const santa = await sharp(art("santa.webp")).resize({ width: 560 }).toBuffer();
const gift = await sharp(art("gift-closed.webp")).resize({ width: 230 }).toBuffer();

const shade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#04141C" stop-opacity=".88"/>
      <stop offset=".62" stop-color="#04141C" stop-opacity=".25"/>
      <stop offset="1" stop-color="#04141C" stop-opacity="0"/>
    </linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <text x="70" y="262" font-family="'Times New Roman', Times, serif" font-size="108" fill="#F1DEB4">đắm say</text>
    <text x="74" y="334" font-family="Arial, Helvetica, sans-serif" font-size="34" fill="#FFFFFF">Quà Giáng sinh cho người thương</text>
    <text x="74" y="384" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#D2AE5C">thiệp nhung · quyển sổ ảnh · cây điều ước</text>
  </svg>`
);

await sharp(bg)
  .composite([
    { input: shade, top: 0, left: 0 },
    { input: santa, top: 70, left: 610 },
    { input: gift, top: 380, left: 880 },
  ])
  .png({ compressionLevel: 9 })
  .toFile(path.join(root, "src/app/opengraph-image.png"));

console.log("wrote src/app/opengraph-image.png");
