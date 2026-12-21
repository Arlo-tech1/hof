import type { AnchorHTMLAttributes, ImgHTMLAttributes } from "react";

// The small transparent export is shared by both themes and the opening reel.
export const hofLogoSrc = import.meta.env.BASE_URL + "hof-logo.png";
export const hofArtworkSrc = import.meta.env.BASE_URL + "hof-mark.svg?v=studio";

export function HofWordmark({ alt = "House of Fatoba", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return <img width={432} height={184} {...props} src={hofLogoSrc} alt={alt} />;
}

export function HofLogo({ className = "", href = "#home", ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...props} href={href} className={`hof-logo ${className}`} aria-label="House of Fatoba home">
      <HofWordmark alt="" />
    </a>
  );
}

export default HofLogo;
