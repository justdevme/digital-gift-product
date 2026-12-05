// Renders the gallery cover for the Wrapped template (portrait 941x1672; the middle band survives a 4:3 crop).
import sharp from "sharp";
const W = 941, H = 1672;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="75%">
      <stop offset="0" stop-color="#6B1E2C"/><stop offset="0.55" stop-color="#3D1119"/><stop offset="1" stop-color="#2A0B12"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <circle cx="90" cy="520" r="360" fill="#7D2C39" opacity="0.5"/>
  <circle cx="800" cy="1080" r="230" fill="none" stroke="#D2AE5C" stroke-width="4"/>
  <circle cx="780" cy="560" r="110" fill="none" stroke="#D2AE5C" stroke-width="3" opacity="0.7"/>
  <text x="84" y="620" font-family="Arial" font-size="40" letter-spacing="14" fill="#D2AE5C">WRAPPED · CẶP ĐÔI</text>
  <text x="64" y="880" font-family="Georgia" font-style="italic" font-size="290" fill="#FBF6F1">2026</text>
  <text x="84" y="990" font-family="Georgia" font-size="70" fill="#F3E2D7">Năm của An &amp; Minh</text>
  <rect x="84" y="1040" width="160" height="3" fill="#D2AE5C"/>
</svg>`;
await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile("public/premium/wrapped.webp");
console.log("wrote public/premium/wrapped.webp");
