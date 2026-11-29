// Downloads a Google Font's woff2 files into public/fonts/<slug>/ and prints matching @font-face CSS.
//   node scripts/selfhost-font.mjs "<family>" "<css2 query>" <slug> [subset,subset,...]
//   node scripts/selfhost-font.mjs "Pinyon Script" "family=Pinyon+Script" pinyon-script
// Needed because next/font/google fails on some fonts under this Turbopack version.
// Default subsets cover Vietnamese + Latin; fonts shipped as a single "fallback" block are kept whole.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [family, query, slug, subsetArg] = process.argv.slice(2);
if (!family || !query || !slug) {
  console.error('usage: node scripts/selfhost-font.mjs "<family>" "<css2 query>" <slug> [subsets]');
  process.exit(1);
}
const wanted = new Set((subsetArg ?? "vietnamese,latin-ext,latin,fallback").split(","));
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";

const css = await (
  await fetch(`https://fonts.googleapis.com/css2?${query}&display=swap`, { headers: { "User-Agent": UA } })
).text();

const outDir = join("public", "fonts", slug);
mkdirSync(outDir, { recursive: true });

const faces = [];
for (const [, subset, body] of css.matchAll(/\/\* ([\w-]+) \*\/\s*@font-face \{([^}]*)\}/g)) {
  if (!wanted.has(subset)) continue;
  const style = body.match(/font-style:\s*(\w+)/)[1];
  const weight = body.match(/font-weight:\s*([\d ]+);/)[1].trim();
  const url = body.match(/url\(([^)]+)\)/)[1];
  const range = body.match(/unicode-range:\s*([^;]+);/)?.[1].trim();
  const file = `${style}-${subset}.woff2`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed ${res.status} ${url}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  writeFileSync(join(outDir, file), bytes);
  console.error(`${file}  ${(bytes.length / 1024).toFixed(1)} KB  weight ${weight}`);
  faces.push(
    `/* ${family} ${subset} ${style} */\n@font-face {\n  font-family: "${family}";\n  font-style: ${style};\n  font-weight: ${weight};\n  font-display: swap;\n  src: url("/fonts/${slug}/${file}") format("woff2");${range ? `\n  unicode-range: ${range};` : ""}\n}`
  );
}
if (faces.length === 0) throw new Error("no matching @font-face blocks; check subsets");
console.log(faces.join("\n\n"));
