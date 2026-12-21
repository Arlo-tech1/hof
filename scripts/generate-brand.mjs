// Run with the studio's black-on-white original. Keep the JPEG and its EXIF private.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const input = process.argv[2];
if (!input) throw new Error("Pass the original HOF logo to node scripts/generate-brand.mjs");
const save = (name, data) => writeFile(new URL("../public/" + name, import.meta.url), data);

// Each grey value is the original coverage of black ink on white paper.
// Remove only blank margins. No threshold, tracing or re-drawing.
const { data: grey, info } = await sharp(input).rotate().greyscale().raw().toBuffer({ resolveWithObject: true });
let left = info.width, top = info.height, right = -1, bottom = -1;
for (let i = 0; i < grey.length; i++) {
  if (grey[i] === 255) continue;
  const x = i % info.width, y = Math.floor(i / info.width);
  left = Math.min(left, x);
  right = Math.max(right, x);
  top = Math.min(top, y);
  bottom = Math.max(bottom, y);
}
if (right < left) throw new Error("The logo is blank");
const width = right - left + 1, height = bottom - top + 1;
const svg = (w, h, content) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>House of Fatoba</title>${content}</svg>\n`;
const embed = (png, w, h) =>
  `<image width="${w}" height="${h}" xlink:href="data:image/png;base64,${png.toString("base64")}"/>`;

// Keep the existing public SVG URLs and embed the lossless, transparent artwork.
async function mark(ink, name) {
  const rgba = Buffer.alloc(width * height * 4, ink);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      rgba[(y * width + x) * 4 + 3] = 255 - grey[(y + top) * info.width + x + left];
    }
  }
  const png = await sharp(rgba, { raw: { width, height, channels: 4 } })
    .toColourspace("b-w").png({ compressionLevel: 9 }).toBuffer();
  await save(name, svg(width, height, embed(png, width, height)));
  return png;
}
const black = await mark(0, "hof-mark.svg");
await save("hof-logo.png", await sharp(black).resize(432).toColourspace("b-w").png({ compressionLevel: 9 }).toBuffer());
await mark(255, "hof-mark-white.svg");

function square(size, padding) {
  return sharp(black).flatten({ background: "#fff" })
    .resize(size - 2 * padding, size - 2 * padding, { fit: "contain", background: "#fff" })
    .extend({ top: padding, left: padding, bottom: padding, right: padding, background: "#fff" })
    .png({ compressionLevel: 9 }).toBuffer();
}
const sizes = [16, 32, 48];
const icons = await Promise.all(sizes.map(size => square(size, size === 16 ? 0 : 1)));
await save("favicon-16x16.png", icons[0]);
await save("favicon-32x32.png", icons[1]);
await save("apple-touch-icon.png", await square(180, 14));
await save("android-chrome-192x192.png", await square(192, 14));
await save("android-chrome-512x512.png", await square(512, 36));
// The full mark fits inside the maskable icon's central 80% safe circle.
await save("maskable-512x512.png", await square(512, 72));
const favicon = await square(256, 6);
await save("favicon.svg", svg(256, 256,
  '<clipPath id="tile"><rect width="256" height="256" rx="36"/></clipPath>' +
  '<g clip-path="url(#tile)">' + embed(favicon, 256, 256) + '</g>'));

// ICO directory followed by one PNG per size.
const header = Buffer.alloc(6 + 16 * icons.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(icons.length, 4);
let offset = header.length;
icons.forEach((png, i) => {
  const entry = 6 + i * 16;
  header[entry] = header[entry + 1] = sizes[i];
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(png.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += png.length;
});
await save("favicon.ico", Buffer.concat([header, ...icons]));
