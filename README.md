# HOF - House of Fatoba

Photography portfolio built with React, TypeScript, Vite, Tailwind CSS, Motion and Lucide.

## Run locally

```sh
npm install
npm run dev
```

Open the URL printed by Vite, normally http://localhost:5173/.

```sh
npx tsc --noEmit
npm run build
npm run preview
```

## Project structure

- `src/main.tsx` loads the HOF application in `src/App.tsx`.
- `src/components/ui/` contains the supplied animation and interaction components. The `@/components/ui` alias keeps registry imports consistent with the shadcn structure.
- `src/components/site-footer.tsx` combines the Tuck Pile layout with the Halftone HOF wordmark.
- `src/index.css` contains Tailwind and the site's styles and colour tokens.
- `components.json` configures shadcn paths for this Vite application; React Server Components are disabled.
- `src/data/galleries.js` supplies the real portfolio photographs. Photos marked `placeholder: true` are excluded from interactive photo collections.
- `assets/media/hero-portrait-cutout.webp` is the transparent hero portrait.

The page includes the fan preloader, Elias inspired hero, a persistent animated constellation mesh behind the full page, iris reveal, orbit slider, glass folders and combined footer. The mesh follows the saved light or dark theme and responds to the pointer across the page. The brand palette is teal #008080, red #EF233C, black #131516 and white #FFFFFF.

## Updating content

Edit galleries in `src/data/galleries.js`, adding imported photo files from `assets/media/`. Run `npm run images` to use the existing Sharp image pipeline when originals are available. Contact details remain the photographer's existing email, Instagram and WhatsApp. Inquiries open WhatsApp with the form contents ready to send.

The older `src/App.jsx` is retained as a historical reference; the active entry explicitly imports `src/App.tsx`.

## Portfolio and booking

The orbit slider uses the supplied circle reveal and pauses off screen, in hidden tabs, while focused, or while a photo viewer is open. Visitors can pause autoplay, use arrows or swipes, and open the complete photograph. Only neighbouring slider images are preloaded.

Collections use the original Glass Folder Cards component. The frosted panels open onto real photo sheets; the menu and the collection arrow also open the photo viewer. The viewer supports Escape, arrow keys, touch swipes, thumbnails, focus containment, and return to the selected photo button.

Both inquiry forms collect an optional shoot date and a required location, which are included in the WhatsApp draft. A blocked popup falls back to copying the draft or showing selectable text. Preparing an inquiry does not send it automatically.

The logo comes from the studio’s original black-on-white image. Run `node scripts/generate-brand.mjs <original-image>` to regenerate the transparent mark, black and white SVGs, favicons and home-screen icons. The SVGs embed the original pixel coverage as a lossless PNG. The navigation, loader, stamps, gallery and footer share the same artwork. The interactive footer samples its alpha channel, and the social preview uses the white version.

The hero WebP preserves transparency and uses lossless compression (about 951 KB versus the 1.59 MB PNG). Typography is consolidated around Figtree, Playfair Display, Inter, and IBM Plex Mono.

The sun/moon control beside Let's talk switches the entire page between light and dark palettes. The choice is saved locally as `hof-theme-v1`; first-time visits use light mode. Theme tokens and responsive controls live in `src/themes.css`. The floating back-to-top control appears after scrolling and uses the same smooth navigation, with immediate movement for reduced-motion preferences.
