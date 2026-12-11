"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Expand, Pause, Play } from 'lucide-react';

export type OrbitSlide = { src: string; alt: string; title: string; tags?: [string, string, string] | string[]; caption?: string; position?: string };

type Props = {
  slides: OrbitSlide[];
  /** Seconds each slide stays before the next; the ring fills as it counts. 0 turns autoplay off. */
  interval?: number;
  /** How long the reveal takes, in seconds. */
  duration?: number;
  className?: string;
  onOpenSlide?: (index: number) => void;
};

const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";
// Where the dot sits on the ring, and how far apart the three labels are, in degrees (0 is three o'clock).
const DOT = -32;
const STEP = 17;
// The labels ride just outside the ring; on a phone, just inside it, so they stay on screen.
const labelR = (g: { r: number; w: number }) => (g.w < 640 ? g.r - 14 : g.r + 18);

/**
 * A full-screen slider with an orbit: a thin ring over the photo carries three labels and a dot. Each new
 * slide opens out of the dot as a growing circle while the labels travel on round the ring and the next three
 * follow them in. The ring fills as the slide's time runs down. Arrows, swipes, the keyboard and the little
 * stack of next slides all move it.
 */
export function OrbitSlider({ slides, interval = 6, duration = 1.2, className = "", onOpenSlide }: Props) {
  const host = useRef<HTMLElement>(null);
  const layers = useRef<(HTMLImageElement | null)[]>([null, null]);
  const ring = useRef<SVGCircleElement>(null);
  const pulse = useRef<SVGCircleElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [activeLayer, setActiveLayer] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const pause = useRef({ offscreen: true, hidden: document.hidden, focus: false, user: false, dialog: false });
  const alive = useRef(true);
  const syncPause = useCallback(() => {
    const paused = Object.values(pause.current).some(Boolean);
    state.current.paused = paused;
    if (paused) state.current.timer?.pause(); else state.current.timer?.play();
  }, []);
  // The slide before, and which way we went, for the labels' hand-over.
  const [prev, setPrev] = useState<{ index: number; dir: number } | null>(null);
  const goRef = useRef<(to: number) => void>(() => {});
  const [geo, setGeo] = useState({ cx: 0, cy: 0, r: 0, w: 0, h: 0 });
  const state = useRef({ index: 0, front: 0, busy: false, timer: null as Animation | null, paused: false });
  const reduced = useRef(false);
  const countdownRef = useRef<(() => void) | null>(null);

  // Warm only neighbouring frames, rather than downloading the whole collection at mount.
  useEffect(() => {
    [slides[(index + 1) % slides.length], slides[(index - 1 + slides.length) % slides.length]].filter(Boolean).forEach((sl) => {
      const img = new Image();
      img.src = sl.src;
    });
  }, [slides, index]);
  useEffect(() => { alive.current = true; const element = host.current; return () => { alive.current = false; element?.getAnimations({ subtree: true }).forEach(animation => animation.cancel()); }; }, []);

  // The ring: right of centre on wide screens, high and centred on phones.
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => { reduced.current = media.matches; if (media.matches) { state.current.timer?.cancel(); setPrev(null); } else countdownRef.current?.(); };
    preference();
    media.addEventListener('change', preference);
    const el = host.current!;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const phone = w < 640;
      setGeo(phone ? { cx: w * 0.5, cy: h * 0.4, r: w * 0.4, w, h } : { cx: w * 0.64, cy: h * 0.5, r: Math.min(w, h) * 0.34, w, h });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => { ro.disconnect(); media.removeEventListener('change', preference); };
  }, []);

  const n = slides.length;
  const dotAt = () => {
    const a = (DOT * Math.PI) / 180;
    return { x: geo.cx + Math.cos(a) * geo.r, y: geo.cy + Math.sin(a) * geo.r };
  };

  // The ring's countdown: its stroke draws round once per slide, then the next one comes. On a change the old
  // fill fades away first, and the new one starts drawing once the reveal is under way.
  const countdown = useCallback(
    (wait = 0) => {
      const s = state.current;
      const c = ring.current;
      const old = s.timer;
      s.timer = null;
      if (!c || !interval || reduced.current) {
        old?.cancel();
        return;
      }
      const len = 2 * Math.PI * Number(c.getAttribute("r"));
      c.style.strokeDasharray = `${len}`;
      const begin = () => {
        old?.cancel();
        const t = c.animate({ strokeDashoffset: [len, 0] }, { duration: interval * 1000, delay: Math.max(0, wait - 320), easing: "linear", fill: "forwards" });
        if (s.paused) t.pause();
        t.onfinish = () => goRef.current(s.index + 1);
        s.timer = t;
      };
      if (!old) return begin();
      old.pause();
      const fade = c.animate({ opacity: [1, 0] }, { duration: 320, easing: "ease-out", fill: "forwards" });
      fade.onfinish = () => {
        begin();
        fade.cancel();
      };
    },
    [interval],
  );

  // The reveal itself: the new slide opens out of the dot while the old one sinks back beneath it.
  const reveal = (next: number, forward: boolean, front: HTMLImageElement, back: HTMLImageElement) => {
      const s = state.current;
      const { x, y } = dotAt();
      // Far enough to cover the furthest corner.
      const reach = Math.hypot(Math.max(x, geo.w - x), Math.max(y, geo.h - y)) + 4;
      const ms = duration * 1000;
      front.style.zIndex = "2";
      back.style.zIndex = "1";
      const done = () => {
        if (!alive.current) return;
        s.front = 1 - s.front;
        s.busy = false;
        back.getAnimations().forEach((a) => a.cancel());
      };
      setActiveLayer(1 - s.front);
      if (reduced.current) {
        front.animate({ opacity: [0, 1] }, { duration: 400, fill: "forwards" }).onfinish = done;
      } else {
        // A ring breathes out from the dot as the new slide opens from it.
        pulse.current?.animate({ r: ["5px", "34px"], opacity: [0.7, 0] }, { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        front.getAnimations().forEach((a) => a.cancel());
        front.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`], transform: ["scale(1.18)", "scale(1)"] }, { duration: ms, easing: EASE, fill: "forwards" }).onfinish = done;
        back.animate({ transform: ["scale(1)", "scale(1.06)"], filter: ["brightness(1)", "brightness(0.55)"] }, { duration: ms, easing: EASE, fill: "forwards" });
      }
      setPrev(reduced.current ? null : { index: s.index, dir: forward ? 1 : -1 });
      s.index = next;
      setIndex(next);
      countdown(ms * 0.6);
  };

  const go = useCallback(
    (to: number) => {
      const s = state.current;
      if (s.busy || !n) return;
      const next = ((to % n) + n) % n;
      if (next === s.index) return;
      const forward = to > s.index || (s.index === n - 1 && next === 0 && to !== n - 2);
      s.busy = true;
      const back = layers.current[s.front]!;
      const front = layers.current[1 - s.front]!;
      front.src = slides[next].src;
      front.alt = slides[next].alt;
      front.style.objectPosition = slides[next].position || 'center top';
      // Only once the picture is ready, so the reveal never opens on an empty frame.
      front
        .decode()
        .then(() => { if (alive.current) { setLoadError(false); reveal(next, forward, front, back); } })
        .catch(() => { s.busy = false; if (alive.current) setLoadError(true); });
    },
    // reveal reads the same props and geometry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [n, slides, duration, geo, countdown],
  );

  useEffect(() => {
    goRef.current = go;
    countdownRef.current = countdown;
  });

  // The labels: once the new slide's three are in place, the old three travel on round the ring and fade,
  // and the new three come in behind them.
  useLayoutEffect(() => {
    const box = labels.current;
    if (!box || !prev || reduced.current) return;
    const ms = duration * 1000;
    [...box.children].forEach((el) => {
      const node = el as HTMLElement;
      const outgoing = Number(node.dataset.set) === prev.index;
      const base = DOT + Number(node.dataset.slot) * STEP;
      const keys = outgoing ? [base, base + prev.dir * 70] : [base - prev.dir * 70, base];
      node.animate(
        { transform: keys.map((a) => `rotate(${a}deg) translateX(${labelR(geo)}px) rotate(${-a}deg)`), opacity: outgoing ? [1, 0] : [0, 1] },
        { duration: ms * 0.9, easing: EASE, fill: "both", delay: outgoing ? 0 : ms * 0.12 + Number(node.dataset.slot) * 60 },
      );
    });
  }, [index, prev, duration, geo]);

  // Start the clock, and keep it paused while the slider is off screen or being looked at closely.
  useEffect(() => {
    countdown();
    const el = host.current!;
    if (!el) return;
    const s = state.current;
    const io = new IntersectionObserver(([e]) => {
      pause.current.offscreen = !e.isIntersecting;
      syncPause();
    });
    io.observe(el);
    const visibility = () => { pause.current.hidden = document.hidden; syncPause(); };
    document.addEventListener('visibilitychange', visibility);
    const lock = new MutationObserver(() => { pause.current.dialog = document.body.style.overflow === 'hidden'; syncPause(); });
    lock.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      lock.disconnect();
      s.timer?.cancel();
    };
  }, [countdown, geo.r, syncPause]);
  useEffect(() => { pause.current.user = userPaused; syncPause(); }, [userPaused, syncPause]);

  // Keys and swipes.
  useEffect(() => {
    const el = host.current!;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (!el.contains(document.activeElement)) return;
      if (e.key === "ArrowRight") go(state.current.index + 1);
      if (e.key === "ArrowLeft") go(state.current.index - 1);
    };
    let start: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => (start = { x: e.clientX, y: e.clientY });
    const up = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - start.y)) go(state.current.index + (dx < 0 ? 1 : -1));
      start = null;
    };
    window.addEventListener("keydown", onKey);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("keydown", onKey);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
    };
  }, [go]);

  const slide = slides[index];
  const len = 2 * Math.PI * geo.r;
  const dot = dotAt();
  const tagsFor = (i: number) => (slides[i].tags ?? []).slice(0, 3);
  const sets = prev && prev.index !== index ? [prev.index, index] : [index];
  if (!n) return null;
  return (
    <section ref={host} aria-roledescription="carousel" aria-label="Featured work" onFocusCapture={() => { pause.current.focus = true; syncPause(); }} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) { pause.current.focus = false; syncPause(); } }} className={`orbit-slider relative h-svh min-h-[34rem] touch-pan-y overflow-hidden bg-black text-white select-none ${className}`}>
      {[0, 1].map((k) => (
        // eslint-disable-next-line @next/next/no-img-element -- two layers swapped by hand
        <img
          key={k}
          ref={(el) => {
            layers.current[k] = el;
          }}
          src={k === 0 ? slides[0].src : slides[1 % n].src}
          alt={k === 0 ? slides[0].alt : ""}
          draggable={false}
          aria-hidden={k !== activeLayer}
          loading='lazy'
          className="absolute inset-0 size-full object-cover will-change-transform"
          style={{ zIndex: k === 0 ? 2 : 1, objectPosition: (k === 0 ? slides[0] : slides[1 % n]).position || 'center top' }}
        />
      ))}
      {/* Shade under the words at the bottom left. */}
      <div aria-hidden="true" className="orbit-shade pointer-events-none absolute inset-0 z-[3] bg-[radial-gradient(90%_70%_at_0%_100%,rgba(0,0,0,0.55),transparent_60%)]" />

      {/* The orbit: the ring, its countdown, the dot, and the labels riding it. */}
      {geo.r > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[4]">
          <svg className="absolute inset-0 size-full overflow-visible" width={geo.w} height={geo.h}>
            <circle cx={geo.cx} cy={geo.cy} r={geo.r} fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />
            <circle
              ref={ring}
              data-countdown
              cx={geo.cx}
              cy={geo.cy}
              r={geo.r}
              fill="none"
              stroke="white"
              strokeWidth="1.5"
              strokeDasharray={len}
              strokeDashoffset={len}
              transform={`rotate(${DOT} ${geo.cx} ${geo.cy})`}
            />
            <circle ref={pulse} cx={dot.x} cy={dot.y} r="5" fill="none" stroke="white" strokeWidth="1" opacity="0" />
            <circle cx={dot.x} cy={dot.y} r="5" fill="white" />
            <line x1={dot.x} y1={dot.y} x2={dot.x + 60} y2={dot.y - 60} stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
          </svg>
          <div ref={labels} className="absolute" style={{ left: geo.cx, top: geo.cy }}>
            {sets.flatMap((set) =>
              tagsFor(set).map((tag, i) => (
                <div
                  key={`${set}-${i}-${index}`}
                  data-set={set}
                  data-slot={i}
                  className="absolute top-0 left-0 -translate-y-1/2 text-[clamp(13px,1.2vw,17px)] leading-none font-medium whitespace-nowrap"
                  style={{
                    transform: `rotate(${DOT + i * STEP}deg) translateX(${labelR(geo)}px) rotate(${-(DOT + i * STEP)}deg)`,
                    opacity: set === index ? 1 : 0,
                  }}
                >
                  <span className={`block ${geo.w < 640 ? "-translate-x-full" : ""}`}>{tag}</span>
                </div>
              )),
            )}
          </div>
        </div>
      )}

      {/* The title, the count and the way round. */}
      <div className="orbit-hud pointer-events-none absolute inset-x-0 bottom-0 z-[5] flex flex-wrap items-end justify-between gap-6 p-[5vw] pb-[6vh]">
        <div className="orbit-copy max-w-[40rem]">
          {/* Outgoing and incoming stacked in one cell: the old words leave as the new ones arrive, in the
              direction of travel, each clipped top and bottom only so tight letters keep their overhangs. */}
          <Swap index={index} prev={prev} className="mb-4 text-[14px] font-medium tabular-nums">
            {(i) => (
              <span className="opacity-80">
                {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
            )}
          </Swap>
          <Swap index={index} prev={prev} words className="orbit-title text-[clamp(3rem,8vw,7.5rem)] leading-[0.95] font-semibold tracking-[-0.045em]">
            {(i) => slides[i].title}
          </Swap>
          <Swap index={index} prev={prev} delay={90} className="mt-3 text-[16px] leading-[22px]">
            {(i) => <span className="opacity-80">{slides[i].caption ?? ""}</span>}
          </Swap>
          {onOpenSlide ? <button type='button' className='orbit-open pointer-events-auto' onClick={() => onOpenSlide(index)}><Expand size={15} />View photograph</button> : null}
        </div>
        <div className="orbit-controls pointer-events-auto flex items-center gap-3">
          {interval > 0 ? <button type='button' className='orbit-pause' aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'} aria-pressed={userPaused} onClick={() => { if (userPaused) pause.current.focus = false; setUserPaused(!userPaused); }}>{userPaused ? <Play size={17} /> : <Pause size={17} />}</button> : null}
          {/* The next three, small: when the slide changes they slide along as a reel, the one now showing
              leaving at the front and a new one joining at the back. Click one to go straight there. */}
          <div className="relative mr-2 hidden h-14 w-[152px] sm:block">
            {[0, 1, 2, 3].map((k) => {
              const i = (index + k) % n;
              return (
                <button
                  key={i}
                  type="button"
                  tabIndex={k === 0 ? -1 : 0}
                  onClick={() => go(index + k)}
                  aria-label={`Go to ${slides[i].title}`}
                  className="absolute top-0 left-0 h-14 w-11 animate-[orbit-join_0.9s_cubic-bezier(0.22,1,0.36,1)_both] overflow-hidden rounded-[4px] ring-1 ring-white/30 transition-[translate,opacity,scale] duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] hover:scale-[1.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  style={{ translate: `${(k - 1) * 54}px 0`, opacity: k === 0 ? 0 : 0.85, pointerEvents: k === 0 ? "none" : undefined }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- small preview */}
                  <img src={slides[i].src} alt="" className="size-full object-cover" />
                </button>
              );
            })}
          </div>
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => go(index + d)}
              aria-label={d < 0 ? "Previous slide" : "Next slide"}
              className="grid size-12 place-items-center rounded-full bg-white/15 backdrop-blur-md transition-[background-color,scale] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-white/30 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d={d < 0 ? "M11 4 6 9l5 5" : "m7 4 5 5-5 5"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        Slide {index + 1} of {n}: {slide.title}
      </p>
      {loadError ? <p className='orbit-load-error' role='status'>This photograph could not load. Choose another frame.</p> : null}
      <style>{`
        @keyframes orbit-in { from { transform: translateY(calc(var(--dir) * 135%)); } to { transform: none; } }
        @keyframes orbit-out { from { transform: none; } to { transform: translateY(calc(var(--dir) * -135%)); } }
        @keyframes orbit-join { from { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .orbit-move, [class*="animate-[orbit"] { animation: none !important; } }
      `}</style>
    </section>
  );
}

/** Old and new text in one cell: the old leaves and the new arrives in the direction of travel. */
function Swap({ index, prev, words = false, delay = 0, className = "", children }: { index: number; prev: { index: number; dir: number } | null; words?: boolean; delay?: number; className?: string; children: (i: number) => ReactNode }) {
  const dir = prev?.dir ?? 1;
  const parts = (i: number, leaving: boolean) => {
    const content = children(i);
    const pieces = words && typeof content === "string" ? content.split(" ") : [content];
    return pieces.map((piece, w) => (
      <span key={w} className="inline-block py-[0.1em] [clip-path:inset(0_-0.3em)]">
        <span
          className="orbit-move inline-block"
          style={{
            ["--dir" as string]: dir,
            animation: prev ? `${leaving ? "orbit-out" : "orbit-in"} 1s cubic-bezier(0.76, 0, 0.24, 1) ${delay + w * 55 + (leaving ? 0 : 120)}ms both` : undefined,
          }}
        >
          {piece}
          {words && w < pieces.length - 1 ? "\u00a0" : null}
        </span>
      </span>
    ));
  };
  return (
    <div className={`grid ${className}`}>
      {prev && prev.index !== index && (
        <div key={`out-${prev.index}-${index}`} aria-hidden="true" className="[grid-area:1/1]">
          {parts(prev.index, true)}
        </div>
      )}
      <div key={`in-${index}`} className="[grid-area:1/1]">
        {parts(index, false)}
      </div>
    </div>
  );
}

export default OrbitSlider;
