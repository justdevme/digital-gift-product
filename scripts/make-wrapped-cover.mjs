// Renders the gallery cover for the Wrapped template (portrait 941x1672; the middle band survives a 4:3 crop).
import sharp from "sharp";
const W = 941, H = 1672;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="100%" height="100%" fill="#121212"/>
  <circle cx="120" cy="560" r="330" fill="#FF4FA3"/>
  <circle cx="860" cy="1080" r="260" fill="#6C3CF0"/>
  <path d="M560 1300 a240 240 0 1 1 240 -240 v240 z" fill="#C6F432" transform="translate(-520 120)"/>
  <circle cx="790" cy="560" r="120" fill="none" stroke="#FFD23F" stroke-width="44"/>
  <text x="80" y="640" font-family="Arial Black, Arial" font-weight="900" font-size="64" letter-spacing="10" fill="#fff">WRAPPED</text>
  <text x="60" y="880" font-family="Arial Black, Arial" font-weight="900" font-size="300" letter-spacing="-12" fill="#fff">2026</text>
  <text x="80" y="1000" font-family="Arial" font-weight="700" font-size="76" fill="#fff">Năm của An &amp; Minh</text>
  <rect x="80" y="1050" width="300" height="12" rx="6" fill="#C6F432"/>
</svg>`;
await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile("public/premium/wrapped.webp");
console.log("wrote public/premium/wrapped.webp");
