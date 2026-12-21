import { hofArtworkSrc } from "./brand-mark";
import TuckPileFooter, { type TuckPhoto } from "./ui/tuck-pile-footer";
import HalftoneWordmarkFooter from "./ui/halftone-wordmark-footer";
import { galleries } from "../data/galleries.js";
import { useSiteTheme } from '../lib/site-theme';
import './site-footer-credit.css';

const palettes = {
  light: { background: '#ffffff', ink: '#131516', warm: '#EF233C' },
  dark: { background: '#131516', ink: '#FFFFFF', warm: '#EF233C' },
};

const photos: TuckPhoto[] = galleries.map(gallery => ({
  src: gallery.cover,
  alt: gallery.photos.find(photo => photo.src === gallery.cover)?.alt || gallery.name,
}));

export default function SiteFooter() {
  const theme = useSiteTheme();
  return (
    <div className="hof-footer-composition" data-nav-theme={theme}>
      <TuckPileFooter
        headline={["For the moments", "you'll want to keep."]}
        intro="Planning a portrait, campaign, or celebration in Lagos? Tell me what you have in mind and we can shape the next story together."
        photos={photos}
        note={["House of Fatoba", "Photography / Lagos", "Tell me about", "the next story."]}
        email="contact@syb.studio"
        columns={[
          { title: "Explore", links: [{ label: "Work", href: "#work" }, { label: "About", href: "#about" }, { label: "Services", href: "#services" }] },
          { title: "Collections", links: galleries.map(gallery => ({ label: gallery.name, href: "#collections" })) },
          { title: "Connect", links: [{ label: "Email", href: "mailto:contact@syb.studio" }, { label: "WhatsApp", href: "https://wa.me/message/C7WBEDY73CBVF1" }, { label: "Instagram", href: "https://www.instagram.com/_syb_photography" }] },
        ]}
        tagline={["Photographs with feeling.", "House of Fatoba · Lagos.", "Available for destination work."]}
        height="760px"
        style={{ background: 'var(--site-surface)', color: 'var(--site-ink)' }}
        className="hof-pile-footer"
      />
      <HalftoneWordmarkFooter
        artwork={hofArtworkSrc}
        wordmark="House of Fatoba"
        label="HOUSE OF FATOBA"
        meta="Photography · Lagos, Nigeria"
        columns={[]}
        backToTop={false}
        palette={palettes[theme]}
        dotGap={7}
        radius={110}
        crop={0}
        grain={0.25}
        interactive
        fontFamily="'Inter', Arial, sans-serif"
        fontWeight={900}
        monoFamily="'IBM Plex Mono', ui-monospace, monospace"
        height="clamp(270px, calc(38vw + 120px), 700px)"
        className="hof-halftone-footer"
      />
      <div className="hof-footer-credit">
        <p>© {new Date().getFullYear()} House of Fatoba.</p>
        <p className="hof-footer-credit-byline">
          <span>Designed &amp; developed by</span>
          <a href="https://arlotech.com.ng" target="_blank" rel="noopener noreferrer" aria-label="Arlotech (opens in a new tab)">
            <span>Arlotech</span>
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true" focusable="false">
              <path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </p>
      </div>
    </div>
  );
}
