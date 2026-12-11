import TuckPileFooter, { type TuckPhoto } from "./ui/tuck-pile-footer";
import HalftoneWordmarkFooter from "./ui/halftone-wordmark-footer";
import { galleries } from "../data/galleries.js";
import { useSiteTheme } from '../lib/site-theme';

const palettes = {
  light: { background: 'transparent', ink: '#131516', warm: '#008080' },
  dark: { background: 'transparent', ink: '#FFFFFF', warm: '#EF233C' },
};

const photoFrom = (galleryId: string): TuckPhoto => {
  const gallery = galleries.find((item: { id: string }) => item.id === galleryId);
  const photo = gallery?.photos.find((item: { placeholder?: boolean }) => !item.placeholder);
  return {
    src: photo?.src || gallery?.cover || "",
    alt: photo?.alt || gallery?.name || "House of Fatoba photograph",
  };
};

const photos = [photoFrom("portrait"), photoFrom("editorial"), photoFrom("birthday"), photoFrom("wedding")];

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
          { title: "Collections", links: [{ label: "Portraits", href: "#collections" }, { label: "Editorial", href: "#collections" }, { label: "Celebrations", href: "#collections" }] },
          { title: "Connect", links: [{ label: "Email", href: "mailto:contact@syb.studio" }, { label: "WhatsApp", href: "https://wa.me/message/C7WBEDY73CBVF1" }, { label: "Instagram", href: "https://www.instagram.com/_syb_photography" }] },
        ]}
        tagline={["Photographs with feeling.", "House of Fatoba · Lagos.", "Available for destination work."]}
        height="760px"
        style={{ background: 'var(--site-surface)', color: 'var(--site-ink)' }}
        className="hof-pile-footer"
      />
      <HalftoneWordmarkFooter
        wordmark="H.O.F"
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
        height="clamp(270px, 43vw, 640px)"
        className="hof-halftone-footer"
      />
    </div>
  );
}
