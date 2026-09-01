// Image optimization pipeline (ESM — matches "type": "module" in package.json)
// Put full-resolution originals in src-media/, run `npm run images`
// and get optimized .webp copies in assets/media/.
// Requires `npm install` (sharp).
import { readdir, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = "src-media";
const OUT = "assets/media";
const VALID = [".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"];

async function main() {
  await mkdir(OUT, { recursive: true });
  const files = await readdir(SRC).catch(() => []);

  if (!files.length) {
    console.log(`No source images found in "${SRC}/".`);
    console.log("Add originals there (hero.jpg, photo-1.jpg, ...) and re-run.");
    return;
  }

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (!VALID.includes(ext)) continue;

    const base = path.basename(file, ext);
    const outPath = path.join(OUT, `${base}.webp`);
    const meta = await sharp(path.join(SRC, file))
      .rotate() // respect EXIF orientation
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(outPath);

    console.log(`OK  ${file} -> ${outPath}  (${Math.round(meta.size / 1024)} KB)`);
  }
  console.log("Done. Update references in index.html if filenames changed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
