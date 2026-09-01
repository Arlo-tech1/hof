# SYB — Photographer Portfolio

One-page portfolio site for photographer SYB, built with **React 18 + Vite 5**.
Editorial cream-and-black design: Playfair Display + DM Sans, portfolio grid
with hover overlays and lightbox, contact form, WhatsApp & Instagram links.

## Quick start

```bash
npm install      # installs React, Vite, @vitejs/plugin-react (+ sharp for the image pipeline)
npm run dev      # dev server with HMR -> http://localhost:5173
npm run build    # production build -> dist/
npm run preview  # preview the production build
npm run images   # regenerate optimized .webp assets from src-media/ originals via sharp
```

## Sections

- Sticky header with mobile menu and smooth-scroll navigation
- Hero with availability badge, stats and portrait
- About + Services (portrait / editorial / weddings)
- Selected Work grid (11 pieces) with hover overlays, click-to-open lightbox
  and category-ready filtering (`activeFilter` state in `App.jsx`)
- "View more on Instagram" call-to-action after the grid
- Contact section with inquiry form + WhatsApp / Instagram links
- Full footer with quick nav, contact links and social icons

## Structure

```
index.html                  entry HTML (fonts, favicons, #root)
src/main.jsx                React root
src/App.jsx                 all sections, portfolio data, lightbox
src/App.css                 design tokens + all styles (cream/editorial theme)
assets/media/               optimized .webp images used by the site
scripts/optimize-images.js  sharp pipeline (run via `npm run images`)
src-media/                  full-resolution originals (local only, not committed)
public/                     favicons + site.webmanifest
```

## Notes

- **Deploy:** `npm run build` → upload `dist/`. The production base is relative
  (`./`), so it works from subfolders — GitHub Pages project sites, cPanel, etc.
- **Social links** point to Instagram (`@_syb_photography`) and WhatsApp.
- **Contact form is client-side only** (demo) — wire it to a service such as
  Formspree before launch.

