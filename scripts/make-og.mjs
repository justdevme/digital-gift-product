// Builds src/app/opengraph-image.png (1200x630) from the premium artwork. Run: node scripts/make-og.mjs
import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const art = (f) => path.join(root, "public/premium", f);
const W = 1200;
const H = 630;

const bg = await sharp({ create: { width: W, height: H, channels: 3, background: "#150A0C" } }).png().toBuffer();

// the five painted covers in a row under the title
const names = ["ornament", "cake", "rings", "envelope", "glass"];
const small = [];
const sw = 130;
const sh = 300;
for (let i = 0; i < names.length; i++) {
  const img = await sharp(art(`${names[i]}.webp`)).resize(sw, sh, { fit: "cover" }).composite([
    { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${sw}" height="${sh}"><rect width="${sw}" height="${sh}" rx="14" fill="#fff"/></svg>`), blend: "dest-in" },
  ]).png().toBuffer();
  small.push({ input: img, left: 40 + i * (sw + 14), top: 290 });
}

const text = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <text x="48" y="120" font-family="'Times New Roman', Times, serif" font-size="104" fill="#F1DEB4">đắm say</text>
    <text x="52" y="178" font-family="Arial, Helvetica, sans-serif" font-size="32" fill="#FFFFFF">Quà tặng bằng một đường link</text>
    <text x="52" y="226" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#D2AE5C">giáng sinh · sinh nhật · kỷ niệm · tỏ tình · làm lành</text>
  </svg>`
);

await sharp(bg).composite([...small, { input: text, top: 0, left: 0 }]).png({ compressionLevel: 9 }).toFile(path.join(root, "src/app/opengraph-image.png"));
console.log("wrote src/app/opengraph-image.png");
