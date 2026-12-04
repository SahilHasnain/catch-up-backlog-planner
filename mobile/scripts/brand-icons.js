/**
 * Generates Catch-Up brand assets from the same funnel glyph used in the app.
 * Run from mobile/: node scripts/brand-icons.js
 */
const path = require("path");
const sharp = require("sharp");

const OUT = path.join(__dirname, "..", "assets", "images");

const INK = "#0b1220";
const BG = "#f5f6fb";
const FUNNEL = "M3.5 5.5h17l-6.6 7.4v5.2l-3.8 2.4v-7.6L3.5 5.5Z";

function funnel({ x, y, size, color = "#ffffff", filled = false }) {
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24">
    <path d="${FUNNEL}" fill="${filled ? color : "none"}" stroke="${color}"
      stroke-width="${filled ? 1 : 1.8}" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function mark({ size, background, inset, radius, funnelSize, funnelColor }) {
  const square = size - inset * 2;
  const offset = (size - funnelSize) / 2;
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    ${background ? `<rect width="${size}" height="${size}" fill="${background}"/>` : ""}
    <rect x="${inset}" y="${inset}" width="${square}" height="${square}" rx="${radius}" fill="${INK}"/>
    ${funnel({ x: offset, y: offset, size: funnelSize, color: funnelColor })}
  </svg>`;
}

async function render(name, size, svg) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path.join(OUT, name));
  console.log("wrote", name);
}

(async () => {
  await render("icon.png", 1024, mark({ size: 1024, background: BG, inset: 132, radius: 180, funnelSize: 456, funnelColor: "#ffffff" }));
  await render("splash-icon.png", 512, mark({ size: 512, background: null, inset: 40, radius: 96, funnelSize: 260, funnelColor: "#ffffff" }));
  await render("favicon.png", 48, mark({ size: 48, background: BG, inset: 4, radius: 9, funnelSize: 26, funnelColor: "#ffffff" }));

  await render("android-icon-background.png", 512, `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><rect width="512" height="512" fill="${BG}"/></svg>`);
  await render("android-icon-foreground.png", 512, mark({ size: 512, background: null, inset: 96, radius: 72, funnelSize: 196, funnelColor: "#ffffff" }));

  const mono = `<svg width="432" height="432" xmlns="http://www.w3.org/2000/svg">
    ${funnel({ x: 66, y: 66, size: 300, color: "#ffffff", filled: true })}
  </svg>`;
  await render("android-icon-monochrome.png", 432, mono);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
