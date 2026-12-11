"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type IrisPhoto = { src: string; alt: string };

type IrisScrollProps = {
  text: string;
  image: IrisPhoto;
  at?: number;
  children?: ReactNode;
  length?: number;
  ground?: string;
  ink?: string;
  weight?: number;
  className?: string;
};

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

/** Scroll-driven iris reveal, used as the transition into the portfolio. */
export function IrisScroll({
  text,
  at,
  image,
  children,
  length = 1.4,
  ground = "#FFFFFF",
  ink = "#131516",
  weight = 600,
  className = "",
}: IrisScrollProps) {
  const hostRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const linesRef = useRef<Array<HTMLParagraphElement | null>>([]);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const [arrived, setArrived] = useState(false);
  const words = text.split(" ");
  const slot = clamp(at ?? words.length - 1, 0, words.length);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let progress = 0;
    let target = 0;
    let frame = 0;
    let last = performance.now();
    let visible = false;
    let running = false;
    let landed = false;

    const render = () => {
      const frameBox = frameRef.current?.getBoundingClientRect();
      const dotBox = dotRef.current?.getBoundingClientRect();
      const layer = layerRef.current;
      const photo = imageRef.current;
      if (!frameBox || !dotBox || !layer || !photo) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      const radiusStart = dotBox.width / 2;
      const centerX = dotBox.left - frameBox.left + radiusStart;
      const centerY = dotBox.top - frameBox.top + dotBox.height / 2;
      const eased = smooth(clamp(progress / 0.9, 0, 1));
      const x = centerX + (width / 2 - centerX) * eased;
      const y = centerY + (height / 2 - centerY) * eased;
      const endRadius = Math.hypot(width / 2, height / 2) + 3;
      const radius = radiusStart * Math.pow(endRadius / Math.max(radiusStart, 1), eased);

      layer.style.clipPath = `circle(${radius.toFixed(2)}px at ${x.toFixed(2)}px ${y.toFixed(2)}px)`;
      photo.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      photo.style.transform = `scale(${(1.24 - 0.24 * eased).toFixed(4)})`;
      linesRef.current[0]!.style.opacity = String(1 - clamp((eased - 0.2) / 0.42, 0, 1));
      linesRef.current[1]!.style.opacity = String(1 - clamp((eased - 0.14) / 0.36, 0, 1));
      if (hintRef.current) hintRef.current.style.opacity = String(0.7 * (1 - clamp(progress / 0.06, 0, 1)));

      if (!landed && progress > 0.93) {
        landed = true;
        setArrived(true);
      } else if (landed && progress < 0.88) {
        landed = false;
        setArrived(false);
      }
    };

    const tick = (now: number) => {
      if (!visible) {
        running = false;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const box = host.getBoundingClientRect();
      target = clamp(-box.top / Math.max(1, box.height - window.innerHeight), 0, 1);
      progress = reduceMotion || Math.abs(target - progress) > 0.5
        ? target
        : progress + (target - progress) * (1 - Math.exp(-dt * 7));
      render();
      if (Math.abs(target - progress) < 0.0001) {
        progress = target;
        render();
        running = false;
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (running || !visible) return;
      running = true;
      last = performance.now();
      frame = window.requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        running = false;
        window.cancelAnimationFrame(frame);
      }
    });

    observer.observe(host);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [text, slot]);

  const line = (copy: number) => (
    <p
      key={copy}
      ref={(node) => { linesRef.current[copy] = node; }}
      aria-hidden={copy === 1}
      className="iris-line"
      style={{ color: copy === 0 ? ink : "#FFFFFF" }}
    >
      <span className="iris-text" style={{ fontWeight: weight }}>
        {words.map((word, index) => (
          <span key={`${copy}-${index}`}>
            {index === slot ? (
              <>
                <span ref={copy === 0 ? dotRef : undefined} className="iris-dot" aria-hidden="true" />{" "}
              </>
            ) : null}
            <span className="iris-word">{word}</span>
            {index < words.length - 1 ? " " : null}
          </span>
        ))}
        {slot >= words.length ? <span ref={copy === 0 ? dotRef : undefined} className="iris-dot" aria-hidden="true" /> : null}
      </span>
    </p>
  );

  return (
    <section
      ref={hostRef}
      className={`iris-scroll ${className}`}
      data-nav-theme={arrived ? 'dark' : 'light'}
      style={{ height: `${(length + 1) * 100}svh`, background: ground }}
    >
      <div ref={frameRef} className="iris-frame">
        {line(0)}
        <div ref={layerRef} className="iris-layer" style={{ clipPath: "circle(0px at 50% 50%)" }}>
          <img ref={imageRef} src={image.src} alt={image.alt} className="iris-photo" />
          {line(1)}
        </div>
        <p ref={hintRef} className="iris-hint" style={{ color: ink }} aria-hidden="true">Scroll to open</p>
        <div className="iris-outro" data-arrived={arrived} aria-hidden={!arrived}>{children}</div>
      </div>
    </section>
  );
}

export default IrisScroll;
