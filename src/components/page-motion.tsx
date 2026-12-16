import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import './page-motion.css';

const reducedQuery = '(prefers-reduced-motion: reduce)';
const subscribeReduced = (callback: () => void) => {
  const media = matchMedia(reducedQuery);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
};
const getReduced = () => matchMedia(reducedQuery).matches;

export function navigateToSection(href: string) {
  const target = document.getElementById(href.slice(1));
  if (!target) return;
  const event = new CustomEvent('hof:navigate', { detail: target, cancelable: true });
  if (window.dispatchEvent(event)) target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  if (location.hash !== href) history.pushState(null, '', href);
}

export function RevealHeading({ lines, as = 'h2', id, className = '' }: {
  lines: ReactNode[]; as?: 'h2' | 'h3'; id?: string; className?: string;
}) {
  const Tag = as;
  return <Tag id={id} className={className} data-reveal-heading>{lines.map((line, i) =>
    <span className='motion-title-line' key={i}><span className='motion-title-inner'>{line}{i < lines.length - 1 ? ' ' : null}</span></span>
  )}</Tag>;
}

/** Native page scrolling keeps the sticky iris and the existing canvases in sync. */
export default function PageMotion({ enabled, locked }: { enabled: boolean; locked: boolean }) {
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, () => true);
  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  useEffect(() => {
    document.documentElement.dataset.motionMode = reduced ? 'reduced' : 'smooth';
    if (!enabled || reduced) return;
    const root = document.querySelector<HTMLElement>('.site-shell');
    if (!root) return;
    const lenis = new Lenis({
      autoRaf: true, lerp: .085, smoothWheel: true, syncTouch: false,
      anchors: { duration: 1.2 },
      prevent: node => !!node.closest('[data-lenis-prevent], [role="dialog"]') || lockedRef.current,
      virtualScroll: ({ event, deltaY }) => {
        const field = event.target;
        if (!(field instanceof HTMLTextAreaElement)) return true;
        // Keep page scrolling at either edge and when the message fits.
        const scrollField = event.type === 'wheel' && (deltaY > 0
          ? field.scrollTop + field.clientHeight < field.scrollHeight - 1
          : deltaY < 0 && field.scrollTop > 0);
        // Stop an existing glide before it can overwrite native scrolling.
        if ((event.type === 'touchstart' || scrollField) && lenis.isScrolling === 'smooth') {
          lenis.reset();
        }
        return !scrollField;
      },
    });
    const syncLock = () => {
      const blocked = lockedRef.current || document.body.style.overflow === 'hidden' || document.documentElement.style.overflow === 'hidden';
      if (blocked) lenis.stop(); else lenis.start();
    };
    const locks = new MutationObserver(syncLock);
    locks.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    locks.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    syncLock();
    const navigate = (event: Event) => {
      event.preventDefault();
      lenis.scrollTo((event as CustomEvent<HTMLElement>).detail, { duration: 1.25, force: true });
    };
    window.addEventListener('hof:navigate', navigate);

    const animations = new Set<Animation>();
    const pending = new Set<HTMLElement>();
    const mobile = matchMedia('(max-width: 767px)').matches;
    const play = (element: HTMLElement, delay: number, line = false) => {
      const animation = element.animate([
        { opacity: line ? 1 : 0, transform: line ? 'translate3d(0,115%,0)' : `translate3d(0,${mobile ? 18 : 28}px,0)` },
        { opacity: 1, transform: 'translate3d(0,0,0)' },
      ], { duration: line ? (mobile ? 850 : 1300) : (mobile ? 700 : 1100), delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
      animations.add(animation);
      animation.onfinish = () => { animation.cancel(); animations.delete(animation); };
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target as HTMLElement;
        element.classList.remove('motion-pending');
        element.dataset.revealed = 'true';
        pending.delete(element);
        observer.unobserve(element);
        const lines = element.querySelectorAll<HTMLElement>('.motion-title-inner');
        if (lines.length) lines.forEach((line, i) => play(line, i * (mobile ? 50 : 90), true));
        else play(element, Number(element.dataset.revealDelay || 0));
      });
    }, { rootMargin: '0px 0px -9% 0px', threshold: 0 });
    const targets = new Set(root.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-heading], .tpf-copy > *, .tpf-col, .tpf-tag'));
    root.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach(group => {
      Array.from(group.children).forEach((child, i) => {
        const element = child as HTMLElement;
        element.dataset.revealDelay = String(Math.min(i, 4) * (mobile ? 50 : 80));
        targets.add(element);
      });
    });
    targets.forEach(element => {
      element.classList.add('motion-pending');
      pending.add(element);
      observer.observe(element);
    });

    // Drift is applied to media/content, never to a section that contains sticky elements.
    const images = [...root.querySelectorAll<HTMLElement>('[data-parallax]')];
    const flows = [...root.querySelectorAll<HTMLElement>('[data-section-flow]')];
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = innerHeight;
      images.forEach(image => {
        const box = image.getBoundingClientRect();
        if (box.bottom < 0 || box.top > height) return;
        const progress = Math.max(-1, Math.min(1, (height / 2 - box.top - box.height / 2) / height));
        image.style.setProperty('--image-drift', `${progress * (mobile ? 12 : 28)}px`);
      });
      flows.forEach(section => {
        const box = section.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (height * .55 - box.bottom) / (height * .55)));
        section.style.setProperty('--section-exit', String(progress));
      });
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    update();
    return () => {
      lenis.destroy(); locks.disconnect(); observer.disconnect();
      window.removeEventListener('hof:navigate', navigate);
      window.removeEventListener('scroll', wake); window.removeEventListener('resize', wake);
      cancelAnimationFrame(frame);
      animations.forEach(animation => animation.cancel());
      pending.forEach(element => element.classList.remove('motion-pending'));
      images.forEach(image => image.style.removeProperty('--image-drift'));
      flows.forEach(section => section.style.removeProperty('--section-exit'));
    };
  }, [enabled, reduced]);
  return null;
}
