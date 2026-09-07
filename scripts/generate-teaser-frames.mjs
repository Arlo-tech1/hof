// ============================================================
// Generates the two temporary "collection coming soon" frames
// used in the Wedding gallery until real wedding photographs
// are delivered. Styled with the site's cream/black editorial
// palette (see the design tokens in src/App.css).
//
// Re-run after editing:   node scripts/generate-teaser-frames.mjs
// Safe to delete this script once the placeholders are replaced
// with real photographs.
// ============================================================
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const W = 1200;
const H = 1500;

// Cream page + double editorial frame (matches --cream, --black, --line)
const page = `<rect width="${W}" height="${H}" fill="#f4f1ea"/>`;
const frame = `
  <rect x="36" y="36" width="${W - 72}" height="${H - 72}" fill="none" stroke="#111111" stroke-width="2" />
  <rect x="52" y="52" width="${W - 104}" height="${H - 104}" fill="none" stroke="#d9d5cc" stroke-width="1" />`;

// Thin rule with a gold centre dot (matches the availability-dot gold)
const ornament = (y) => `
  <line x1="${W / 2 - 70}" y1="${y}" x2="${W / 2 - 14}" y2="${y}" stroke="#111111" stroke-width="1" />
  <circle cx="${W / 2}" cy="${y}" r="4" fill="#bd9a3e" />
  <line x1="${W / 2 + 14}" y1="${y}" x2="${W / 2 + 70}" y2="${y}" stroke="#111111" stroke-width="1" />`;

const cardOne = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${page}
  ${frame}
  ${ornament(480)}
  <text x="600" y="700" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="170" fill="#111111" text-anchor="middle">SYB</text>
  <text x="600" y="806" font-family="Verdana, Arial, sans-serif" font-size="38" letter-spacing="18" fill="#111111" text-anchor="middle">WEDDINGS</text>
  <text x="600" y="905" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="34" fill="#77736d" text-anchor="middle">new collection — coming soon</text>
  ${ornament(1020)}
</svg>`;

const cardTwo = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${page}
  ${frame}
  ${ornament(430)}
  <text x="600" y="640" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="96" fill="#111111" text-anchor="middle">Vows &amp; Veils</text>
  <text x="600" y="730" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="34" fill="#77736d" text-anchor="middle">the full gallery is forming</text>
  ${ornament(840)}
  <text x="600" y="930" font-family="Verdana, Arial, sans-serif" font-size="26" letter-spacing="12" fill="#111111" text-anchor="middle">ENQUIRE FOR A PREVIEW</text>
</svg>`;

const outDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "assets",
  "media"
);

await sharp(Buffer.from(cardOne))
  .webp({ quality: 90 })
  .toFile(path.join(outDir, "wedding-soon-01.webp"));

await sharp(Buffer.from(cardTwo))
  .webp({ quality: 90 })
  .toFile(path.join(outDir, "wedding-soon-02.webp"));

console.log("Wrote wedding-soon-01.webp and wedding-soon-02.webp");