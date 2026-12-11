import type { AnchorHTMLAttributes, SVGProps } from "react";
import { HOF_MAIN, HOF_STUDIO } from './brand-glyphs';

export function HofWordmark(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox='0 0 680 300' fill='currentColor' {...props}><path d={HOF_MAIN} /><path d={HOF_STUDIO} /><path d='M16 72V22h55M664 228v50h-55' fill='none' stroke='currentColor' strokeWidth='5' /></svg>;
}

type HofLogoProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  compact?: boolean;
};

/** HOF wordmark with the full House of Fatoba name carried in the lockup. */
export function HofLogo({ compact = false, className = "", ...props }: HofLogoProps) {
  return (
    <a
      {...props}
      href={props.href || "#home"}
      className={"hof-logo " + (compact ? "hof-logo-compact " : "") + className}
      aria-label="House of Fatoba home"
    >
      <HofWordmark className='hof-logo-svg' aria-hidden='true' />
    </a>
  );
}

export default HofLogo;
