import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";


// Generate a crawler-friendly, branded share card from real portfolio assets.
// The final JPEG is emitted at a stable URL, not a Vite-hashed asset path.
const shareOrigin = "https://hofphotograhers.vercel.app";
const shareImage = shareOrigin + "/social-preview.jpg?v=studio";
const shareTitle = "H.O.F Studio — House of Fatoba Photography";
const shareDescription = "Photographs with feeling. Portraits, celebrations and editorial stories in Lagos and beyond.";
const shareAlt = "House of Fatoba camera logo alongside a portrait and a scarlet eveningwear photograph from the House of Fatoba portfolio.";

function socialPreview() {
  const source = (name) => fileURLToPath(new URL(name, import.meta.url));
  return {
    name: "hof-social-preview",
    transformIndexHtml() {
      const og = {
        "og:type": "website",
        "og:site_name": "H.O.F Studio",
        "og:title": shareTitle,
        "og:description": shareDescription,
        "og:url": shareOrigin + "/",
        "og:image": shareImage,
        "og:image:secure_url": shareImage,
        "og:image:type": "image/jpeg",
        "og:image:width": "1200",
        "og:image:height": "630",
        "og:image:alt": shareAlt,
        "og:locale": "en_NG",
      };
      const twitter = {
        "twitter:card": "summary_large_image",
        "twitter:title": shareTitle,
        "twitter:description": shareDescription,
        "twitter:image": shareImage,
        "twitter:image:alt": shareAlt,
      };
      return [
        ...Object.entries(og).map(([property, content]) => ({
          tag: "meta", attrs: { property, content }, injectTo: "head",
        })),
        ...Object.entries(twitter).map(([name, content]) => ({
          tag: "meta", attrs: { name, content }, injectTo: "head",
        })),
      ];
    },
    async generateBundle() {
      const { default: sharp } = await import("sharp");
      const [portrait, wedding, logo] = await Promise.all([
        sharp(source("./assets/media/work-03.webp")).rotate()
          .resize(320, 554, { fit: "cover", position: "attention" }).toBuffer(),
        sharp(source("./assets/media/work-11.webp")).rotate()
          .resize(320, 554, { fit: "cover", position: "attention" }).toBuffer(),
        sharp(source("./public/hof-mark-white.svg"))
          .resize(392, 173, { fit: "contain", background: "#00000000" })
          .png().toBuffer(),
      ]);
      const typography = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
        <rect x="32" y="38" width="440" height="554" rx="2" fill="none" stroke="#394344" stroke-width="1"/>
        <rect x="60" y="72" width="34" height="3" fill="#008080"/>
        <text x="60" y="106" font-family="sans-serif" font-size="18" letter-spacing="2.5" fill="#D6DEDE">HOUSE OF FATOBA</text>
        <text x="60" y="355" font-family="serif" font-size="36" fill="#FFFFFF">Photographs</text>
        <text x="60" y="400" font-family="serif" font-size="36" fill="#FFFFFF">with feeling.</text>
        <path d="M60 430H444" stroke="#405657" stroke-width="1"/>
        <text x="60" y="466" font-family="sans-serif" font-size="19" fill="#E4E8E8">Portraits / Editorial / Weddings</text>
        <text x="60" y="552" font-family="sans-serif" font-size="17" letter-spacing="2" fill="#A4CACA">LAGOS &amp; DESTINATION</text>
        <path d="M490 38V592" stroke="#008080" stroke-width="2"/>
      </svg>`);
      const image = await sharp({
        create: { width: 1200, height: 630, channels: 3, background: "#131516" },
      }).composite([
        { input: portrait, left: 508, top: 38 },
        { input: wedding, left: 844, top: 38 },
        { input: logo, left: 56, top: 134 },
        { input: typography, left: 0, top: 0 },
      ]).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
      this.emitFile({ type: "asset", fileName: "social-preview.jpg", source: image });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), socialPreview()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  // Relative asset paths for the BUILD -> dist/ works when hosted from a
  // subfolder (GitHub Pages project sites, cPanel subfolders, etc.).
  // Dev stays on absolute "/" (relative base is unreliable with HMR).
  base: mode === "production" ? "./" : "/",
  // Only treat the real entry as a dep-scan target (ignore archived HTML in _backup-old)
  optimizeDeps: {
    entries: ["index.html"],
  },
  server: {
    watch: {
      ignored: ["**/_backup-old/**", "**/dev-server*.log", "**/dist/**"],
    },
  },
}));
