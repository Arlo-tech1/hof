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
- **Portfolio as the Selected Works orbit**: one cover photograph per
  topic (Birthday / Portrait / Editorial / Wedding) wheels around the
  studio's own camera lens — a transparent cutout photograph wedged into
  the wall (30% sliced off by the edge; original in `src-media/lens.png`).
  Three frames share the stage — the featured one at the focus spot grows
  larger than its two neighbours — scrolling rotates the wheel and a
  gentle idle spin keeps it drifting, while a gold arc around the lens
  counts laps. The note panel dynamically follows the featured topic, and
  the only way to see the rest of a collection is through its frame (hover
  for the "View gallery" chip, or use the Explore button) — which opens
  the category's masonry gallery with hover overlays, a lightbox
  (prev/next + arrow keys) and hash-based URLs (`#/gallery/wedding`) so
  the browser back button and deep links work. All category/photo data
  lives in `src/data/galleries.js`.
- **Dark mode**: warm-charcoal theme (inverted cream, brass-gold accent)
  via the header moon toggle — persisted in localStorage and applied
  before first paint, so there is no flash of the wrong theme. Theme
  tokens live in `src/App.css` (`:root` + `[data-theme="dark"]`).
- "View more on Instagram" call-to-action after the grid
- Contact section with inquiry form + WhatsApp / Instagram links
- Full footer with quick nav, contact links and social icons

## Structure

```
index.html                  entry HTML (fonts, favicons, #root)
src/main.jsx                React root
src/App.jsx                 all sections, portfolio views, lightbox
src/App.css                 design tokens + all styles (cream/editorial theme)
src/data/galleries.js       portfolio categories + photo lists (add photos here)
assets/media/               optimized .webp images used by the site
scripts/optimize-images.js  sharp pipeline (run via `npm run images`)
scripts/generate-teaser-frames.mjs  regenerates the Wedding placeholder frames
src-media/                  full-resolution originals (local only, not committed)
public/                     favicons + site.webmanifest
```

## Notes

- **Deploy:** `npm run build` → upload `dist/`. The production base is relative
  (`./`), so it works from subfolders — GitHub Pages project sites, cPanel, etc.
- **Social links** point to Instagram (`@_syb_photography`) and WhatsApp.
- **Contact form** submits straight to WhatsApp — inquiries open
  `wa.me/<WHATSAPP_NUMBER>` in `src/App.jsx` with the whole message
  pre-filled, so no backend is needed.
- **Adding portfolio photos:** drop originals into `src-media/`, run
  `npm run images`, then list the new `.webp` in the matching gallery in
  `src/data/galleries.js`. The Wedding gallery's two branded "coming soon"
  frames are placeholders (`placeholder: true`) — swap them for real
  photographs when the session is delivered.

