import { useEffect, useRef, useState } from "react";
import "./App.css";

// Local, optimized media — generated from src-media/ via `npm run images`.
// 1.png (owner headshot) -> hero, 13.png (owner on set) -> about.
// The portfolio photographs are organised per category in
// src/data/galleries.js, which imports the work-*.webp frames.
// Hero portrait: owner-supplied `hero-portrait.jpg`, imported directly.
import heroPortrait from "../assets/media/hero-portrait.jpg";
// The orbit lens: owner-supplied photograph, compressed by sharp to a
// transparent 900x506 webp (originals in src-media/lens.png).
import lensImage from "../assets/media/lens.webp";
import aboutOnset from "../assets/media/about-onset.webp";
import { galleries, getGallery } from "./data/galleries.js";

/* ---- Brand icons (original glyphs) ---- */

function InstagramIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

/* ---- Selected Works orbit (wheel around a stationary lens) ---- */

// One frame per portfolio topic — each gallery's cover photograph stands
// in for its whole collection. The other photographs are only viewable
// through that frame: click it (or the Explore button) to open the gallery.
const orbitItems = galleries.map((gallery) => ({
  galleryId: gallery.id,
  galleryName: gallery.name,
  photoCount: gallery.photos.length,
  photo: {
    id: `${gallery.id}-cover`,
    src: gallery.cover,
  },
}));

const ORBIT_COUNT = orbitItems.length;
const ORBIT_STEP = 360 / ORBIT_COUNT; // degrees between neighbouring frames
const ORBIT_FOCUS = 90; // 3 o'clock — the featured spot beside the note panel
const ORBIT_SCROLL_SPAN = 360; // degrees the wheel turns across the sticky scroll
const ORBIT_AUTO_SPEED = 7; // gentle idle spin, degrees per second
const ORBIT_ARC_LENGTH = 2 * Math.PI * 54; // progress ring, r=54 in a 120-unit viewBox

// ---- WhatsApp inquiry routing ----
// SYB's WhatsApp number in international format, DIGITS ONLY (no "+", spaces
// or dashes), e.g. "23480123456". This is what makes the auto-prefill work:
// "Send inquiry" opens https://wa.me/<number>?text=<inquiry> and the whole
// message is already typed in — the visitor only presses send.
//
// Leave "" to fall back to the wa.me/message short link. WhatsApp does not
// allow pre-filling text on short links, so in that mode the site copies the
// composed inquiry to the clipboard instead — the visitor pastes and sends.
const WHATSAPP_NUMBER = "2349034129372";
const WHATSAPP_FALLBACK_URL = "https://wa.me/message/C7WBEDY73CBVF1";

const services = [
  {
    number: "01",
    title: "Portrait Sessions",
    description:
      "Minimal direction, maximum expression — for personal brands, actors, creatives and campaigns.",
    items: ["Studio", "Environmental", "Personal brand"],
    icon: "○",
  },
  {
    number: "02",
    title: "Editorial",
    description:
      "Fashion and commercial imagery that feels effortlessly polished and built for storytelling.",
    items: ["Campaigns", "Lookbooks", "Commercial"],
    icon: "✦",
  },
  {
    number: "03",
    title: "Weddings",
    description:
      "Natural moments, emotional storytelling and light that feels cinematic throughout the day.",
    items: ["Full day", "Intimate", "Destination"],
    icon: "♡",
  },
];

const GALLERY_HASH_PREFIX = "#/gallery/";

// Reads the open gallery from the URL (e.g. #/gallery/wedding) so the
// browser back button and shared deep links work like real navigation.
function readGalleryHash() {
  if (typeof window === "undefined") return null;

  const { hash } = window.location;

  return hash.startsWith(GALLERY_HASH_PREFIX)
    ? decodeURIComponent(hash.slice(GALLERY_HASH_PREFIX.length))
    : null;
}

function OrbitShowcase({ onOpenGallery }) {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const arcRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(
    Math.round(ORBIT_FOCUS / ORBIT_STEP) % ORBIT_COUNT
  );

  // One animation-frame loop drives the whole wheel: gentle idle spin plus
  // scroll progress inside the tall wrapper, written straight to a CSS
  // variable (no per-frame React renders). Layout is measured once and
  // re-measured only on resize — per-frame layout reads are what make
  // scroll-driven wheels stutter. React only hears about it when the
  // featured frame — the one at the pointer — changes.
  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;

    if (!wrap || !stage || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Cached geometry: measured once, refreshed on resize/load only.
    let wrapperTop = 0;
    let scrollSpan = 1;

    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      wrapperTop = rect.top + window.scrollY;
      scrollSpan = Math.max(rect.height - window.innerHeight, 1);
    };

    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);

    let rafId = 0;
    let running = false;
    let lastTime = 0;
    let autoAngle = 0;
    let current = Math.round(ORBIT_FOCUS / ORBIT_STEP) % ORBIT_COUNT;

    const frame = (now) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Visitors who prefer reduced motion still get the scroll-driven
      // rotation (it follows their own input); only the idle spin stops.
      if (!reducedMotion.matches) autoAngle += ORBIT_AUTO_SPEED * delta;

      const progress = Math.min(
        Math.max((window.scrollY - wrapperTop) / scrollSpan, 0),
        1
      );
      const angle = autoAngle + progress * ORBIT_SCROLL_SPAN;

      stage.style.setProperty("--orbit-angle", `${angle.toFixed(2)}deg`);

      // The gold lap counter arcing around the lens (loops per revolution).
      if (arcRef.current) {
        const lap = (angle % 360) / 360;
        arcRef.current.style.strokeDashoffset = `${(
          ORBIT_ARC_LENGTH * (1 - lap)
        ).toFixed(1)}`;
      }

      const index =
        ((Math.round((ORBIT_FOCUS - angle) / ORBIT_STEP) % ORBIT_COUNT) +
          ORBIT_COUNT) %
        ORBIT_COUNT;

      if (index !== current) {
        current = index;
        setActiveIndex(index);
      }

      rafId = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;

      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    };

    const stop = () => {
      if (!running) return;

      running = false;
      cancelAnimationFrame(rafId);
    };

    // Only burn frames while the wheel is anywhere near the viewport.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? start() : stop()));
      },
      { rootMargin: "120px" }
    );

    observer.observe(wrap);

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, []);

  const activeItem = orbitItems[activeIndex];
  const activeGallery = getGallery(activeItem.galleryId);

  return (
    <div className="orbit" ref={wrapRef}>
      <div className="orbit-sticky">
        <div className="orbit-layout">
          <div className="orbit-stage" ref={stageRef}>
            <svg
              className="orbit-progress"
              viewBox="0 0 120 120"
              aria-hidden="true"
            >
              <circle className="orbit-progress-track" cx="60" cy="60" r="54" />
              <circle
                ref={arcRef}
                className="orbit-progress-arc"
                cx="60"
                cy="60"
                r="54"
                strokeDasharray={ORBIT_ARC_LENGTH}
                strokeDashoffset={ORBIT_ARC_LENGTH}
              />
            </svg>
            {/* the lens photograph — a transparent cutout, 30% beyond the wall */}
            <img
              className="orbit-lens"
              src={lensImage}
              alt=""
              aria-hidden="true"
              decoding="async"
            />
            <div className="orbit-ring">
              {orbitItems.map((item, index) => {
                const offset = (index - activeIndex + ORBIT_COUNT) % ORBIT_COUNT;
                const isActive = offset === 0;
                // Only three frames share the stage: the featured one and
                // its two neighbours on the arc.
                const isNear = offset === 1 || offset === ORBIT_COUNT - 1;

                return (
                  <button
                    key={item.photo.id}
                    type="button"
                    className={`orbit-item${
                      isActive ? " is-active" : isNear ? " is-near" : ""
                    }`}
                    style={{
                      "--item-angle": `${(index * ORBIT_STEP).toFixed(2)}deg`,
                      "--tilt": `${((index % 3) - 1) * 6}deg`,
                    }}
                    onClick={() => onOpenGallery(item.galleryId)}
                    aria-label={`Explore the ${item.galleryName} collection — ${item.photoCount} photographs`}
                  >
                    <img
                      src={item.photo.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />

                    <span className="orbit-chip" aria-hidden="true">
                      View gallery →
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="orbit-note">
            <div className="orbit-note-card" key={activeItem.photo.id}>
              <p className="orbit-note-kicker">Now showing</p>

              <h3 className="orbit-note-title">{activeGallery.name}</h3>

              <p className="orbit-note-copy">{activeGallery.description}</p>

              <div className="orbit-note-meta">
                <span>
                  {activeGallery.photos.length}{" "}
                  {activeGallery.photos.length === 1
                    ? "photograph"
                    : "photographs"}
                </span>
                <span>
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(ORBIT_COUNT).padStart(2, "0")}
                </span>
              </div>

              <button
                type="button"
                className="button button-dark orbit-note-cta"
                onClick={() => onOpenGallery(activeGallery.id)}
              >
                Explore the {activeGallery.name.toLowerCase()} gallery
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </aside>
        </div>

        <p className="orbit-hint">
          Scroll to spin the wheel — click a frame to explore its collection
        </p>
      </div>
    </div>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  // null | "sent" | "copied" | "manual" — form-to-WhatsApp feedback states.
  const [submitted, setSubmitted] = useState(null);
  const [inquiryText, setInquiryText] = useState("");

  // Nested portfolio: null = category tiles view, otherwise a gallery id.
  const [activeGalleryId, setActiveGalleryId] = useState(readGalleryHash);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // "light" | "dark" — <html data-theme> drives every color. The initial
  // value is read off <html>, which index.html sets from localStorage
  // before first paint to avoid a flash of the wrong theme.
  const [theme, setTheme] = useState(() => {
    if (typeof document === "undefined") return "light";

    return document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light";
  });

  const activeGallery = getGallery(activeGalleryId);
  const lightboxPhoto = activeGallery
    ? activeGallery.photos[lightboxIndex] || null
    : null;

  // Keep the view in sync with the URL (back/forward buttons, deep links).
  useEffect(() => {
    const onHashChange = () => setActiveGalleryId(readGalleryHash());

    window.addEventListener("hashchange", onHashChange);

    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // When the open category changes: reset the lightbox and bring the
  // gallery header back into view. Skipped on the very first render.
  const prevGalleryRef = useRef(undefined);

  useEffect(() => {
    const isFirstRender = prevGalleryRef.current === undefined;
    const changed = prevGalleryRef.current !== activeGalleryId;

    prevGalleryRef.current = activeGalleryId;

    if (changed) setLightboxIndex(null);

    if (isFirstRender && activeGalleryId) {
      // Deep link: land the visitor directly on the open gallery.
      const work = document.getElementById("work");

      if (work) {
        setTimeout(() => work.scrollIntoView({ block: "start" }), 60);
      }
    } else if (!isFirstRender && changed) {
      document.getElementById("work")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [activeGalleryId]);

  useEffect(() => {
    document.body.style.overflow = lightboxPhoto ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxPhoto]);

  // Apply and persist the theme; keep the browser UI bar in sync too.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);

    try {
      window.localStorage.setItem("syb-theme", theme);
    } catch (err) {
      /* private browsing — the choice just won't persist */
    }

    const meta = document.querySelector('meta[name="theme-color"]');

    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#131211" : "#f4f1ea");
    }
  }, [theme]);

  // Lightbox keyboard controls: Esc closes, arrows step through the gallery.
  useEffect(() => {
    if (lightboxIndex === null || !activeGallery) return undefined;

    const onKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") stepLightbox(1);
      if (e.key === "ArrowLeft") stepLightbox(-1);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, activeGallery]);

  const openGallery = (id) => {
    window.location.hash = `${GALLERY_HASH_PREFIX}${id}`;
  };

  const closeGallery = () => {
    if (readGalleryHash()) window.location.hash = "";
  };

  const openLightbox = (index) => setLightboxIndex(index);

  const closeLightbox = () => setLightboxIndex(null);

  const stepLightbox = (dir) => {
    if (!activeGallery) return;

    const count = activeGallery.photos.length;

    setLightboxIndex((i) => (i === null ? 0 : (i + dir + count) % count));
  };

  const scrollTo = (id) => {
    setMenuOpen(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const sessionValue = String(data.get("session") || "").trim();
    const message = String(data.get("message") || "").trim();

    // Validate before redirecting. The inputs' required/type attributes are
    // the first line of defence; this is a second one so WhatsApp never
    // opens with an empty or malformed inquiry.
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailOk || !sessionValue || !message) {
      setSubmitted("error");
      return;
    }

    // Show the option's visible label ("Birthday", "Wedding", …) in the
    // message rather than the raw value ("birthday", "wedding", …).
    const sessionSelect = form.elements.namedItem("session");
    const service =
      sessionSelect && sessionSelect.selectedIndex > -1
        ? sessionSelect.options[sessionSelect.selectedIndex].text
        : sessionValue;

    // Empty/missing fields are filtered out so nothing ever renders as
    // "undefined" or "null" inside the message.
    const detailLines = [
      name && `Name: ${name}`,
      email && `Email: ${email}`,
      service && `Service: ${service}`,
    ].filter(Boolean);

    const text = [
      "Hello SYB Photographers, I would like to make an inquiry.",
      "",
      ...detailLines,
      ...(message ? ["", "Additional Details:", message] : []),
    ].join("\n");

    // Official click-to-chat format: https://wa.me/<number>?text=<encoded>.
    // encodeURIComponent safely encodes every special character, space and
    // emoji. wa.me works on mobile (WhatsApp app) and desktop (web/desktop
    // app) alike. Short links cannot pre-fill text — without a number the
    // inquiry is copied to the clipboard instead.
    const url = WHATSAPP_NUMBER
      ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
      : WHATSAPP_FALLBACK_URL;

    window.open(url, "_blank", "noopener,noreferrer");

    if (WHATSAPP_NUMBER) {
      setSubmitted("sent");

      setTimeout(() => setSubmitted(null), 6000);

      return;
    }

    setInquiryText(text);

    try {
      await navigator.clipboard.writeText(text);

      setSubmitted("copied");

      setTimeout(() => setSubmitted(null), 8000);
    } catch {
      // Clipboard unavailable (e.g. plain http) — show the text so it can
      // be copied manually.
      setSubmitted("manual");
    }
  };

  const submitLabel =
    submitted === "copied"
      ? "Inquiry copied ✓"
      : submitted === "error"
        ? "Complete the form to send"
        : submitted
          ? "WhatsApp opened ✓"
          : "Send inquiry";

  return (
    <div className="site">

      {/* ================= HEADER ================= */}

      <header className="header">
        <div className="nav-container">

          <button
            className="logo"
            onClick={() => scrollTo("home")}
            aria-label="Go home"
          >
            <span className="logo-main">SYB</span>
            <span className="logo-sub">PHOTOGRAPHER</span>
          </button>

          <nav className={`nav ${menuOpen ? "nav-open" : ""}`}>
            <button onClick={() => scrollTo("about")}>About</button>
            <button onClick={() => scrollTo("services")}>Services</button>
            <button onClick={() => scrollTo("work")}>Work</button>
            <button onClick={() => scrollTo("contact")}>Contact</button>
          </nav>

          <div className="header-actions">
            <button
              className="header-cta"
              onClick={() => scrollTo("contact")}
            >
              Book a session
            </button>

            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>

            <button
              className={`menu-button ${menuOpen ? "active" : ""}`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              <span></span>
              <span></span>
            </button>
          </div>

        </div>
      </header>

      {/* ================= HERO ================= */}

      <main>

        <section id="home" className="hero section">

          <div className="hero-content">

            <div className="availability">
              <span className="availability-dot"></span>
              Now booking  Lagos &amp; destination
            </div>

            <p className="eyebrow">VISUAL STORYTELLER</p>

            <h1>
              Frames that
              <br />
              feel cinematic.
            </h1>

            <p className="hero-description">
              Photography built around light, mood and honest human moments 
              editorial, portrait and wedding work with a quiet, modern edge.
            </p>

            <div className="hero-buttons">
              <button
                className="button button-dark"
                onClick={() => scrollTo("work")}
              >
                View work
              </button>

              <button
                className="button button-outline"
                onClick={() => scrollTo("contact")}
              >
                Book a session
              </button>
            </div>

            <div className="stats">

              <div className="stat">
                <strong>120+</strong>
                <span>Projects</span>
              </div>

              <div className="stat">
                <strong>5 yrs</strong>
                <span>Behind the lens</span>
              </div>

              <div className="stat">
                <strong>40+</strong>
                <span>Happy clients</span>
              </div>

            </div>

            <button
              className="scroll-indicator"
              onClick={() => scrollTo("about")}
            >
              <span>SCROLL</span>
              <span className="arrow">↓</span>
            </button>

          </div>

          <div className="hero-image-wrapper">
            <img
              src={heroPortrait}
              alt="SYB  portrait of the photographer"
              className="hero-image"
            />

            <div className="image-caption">
              <span>SYB — 2025</span>
              <span>01 / 13</span>
            </div>
          </div>

        </section>

        {/* ================= ABOUT ================= */}

        <section id="about" className="about section">

          <div className="section-label">
            01 — ABOUT
          </div>

          <div className="about-grid">

            <div className="about-copy">

              <h2>
                Behind every frame,
                <br />
                a story waiting
                <br />
                to be told.
              </h2>

              <p>
                SYB builds editorial, portrait and wedding photography around
                mood, composition and honest human moments. Each session is
                designed to feel effortless while leaving a strong visual
                memory.
              </p>

              <div className="about-list">

                <div>
                  <span>✓</span>
                  <p>Natural direction  no stiff poses, just real moments</p>
                </div>

                <div>
                  <span>✓</span>
                  <p>Cinematic light and colour, graded by hand</p>
                </div>

                <div>
                  <span>✓</span>
                  <p>Fast, friendly delivery  previews within 48 hours</p>
                </div>

              </div>

            </div>

            <div className="about-image-wrapper">

              <img
                src={aboutOnset}
                alt="SYB on set, seated beneath the studio light"
                className="about-image"
              />

              <p className="caption">
                SYB — on set
              </p>

            </div>

          </div>

        </section>

        {/* ================= SERVICES ================= */}

        <section id="services" className="services section">

          <div className="section-label">
            02 — SERVICES
          </div>

          <div className="services-heading">
            <h2>
              Editorial, portrait and wedding work
              <br />
              with a quiet, <em>cinematic</em> edge.
            </h2>
          </div>

          <div className="services-grid">

            {services.map((service) => (
              <article className="service-card" key={service.number}>

                <div className="service-top">
                  <span className="service-number">
                    {service.number}
                  </span>

                  <span className="service-icon">
                    {service.icon}
                  </span>
                </div>

                <h3>{service.title}</h3>

                <p>{service.description}</p>

                <ul>
                  {service.items.map((item) => (
                    <li key={item}>
                      <span>✓</span>
                      {item}
                    </li>
                  ))}
                </ul>

              </article>
            ))}

          </div>

        </section>

        {/* ================= WORK ================= */}

        <section id="work" className="work section">

          <div className="section-label">
            03 — SELECTED WORK
          </div>

          {activeGallery ? (

            // ---- Nested gallery: one category's full collection ----

            <div className="gallery-view">

              <button
                className="gallery-back"
                onClick={closeGallery}
              >
                <span aria-hidden="true">←</span>
                All categories
              </button>

              <header className="gallery-header">
                <h2>{activeGallery.name}</h2>

                <p>{activeGallery.description}</p>

                <span className="gallery-count">
                  {activeGallery.photos.length}{" "}
                  {activeGallery.photos.length === 1
                    ? "photograph"
                    : "photographs"}
                </span>
              </header>

              <div className="gallery-masonry">

                {activeGallery.photos.map((photo, index) => (

                  <figure
                    className={`gallery-item${
                      photo.placeholder ? " gallery-item-placeholder" : ""
                    }`}
                    key={photo.id}
                    onClick={
                      photo.placeholder
                        ? undefined
                        : () => openLightbox(index)
                    }
                  >

                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading={index > 2 ? "lazy" : "eager"}
                      decoding="async"
                    />

                    {!photo.placeholder && (
                      <figcaption className="gallery-item-info">
                        <span>{photo.title}</span>
                        <span>{photo.year}</span>
                      </figcaption>
                    )}

                  </figure>

                ))}

              </div>

            </div>

          ) : (

            // ---- Main portfolio: the orbit wheel is the showcase ----

            <OrbitShowcase onOpenGallery={openGallery} />

          )}

          <div className="work-more">
            <a
              className="button button-outline"
              href="https://www.instagram.com/_syb_photography"
              target="_blank"
              rel="noreferrer"
            >
              View more on Instagram
              <span aria-hidden="true">↗</span>
            </a>
          </div>

        </section>

        {/* ================= CONTACT ================= */}

        <section id="contact" className="contact section">

          <div className="section-label">
            04 — CONTACT
          </div>

          <div className="contact-grid">

            <div className="contact-copy">

              <h2>
                Let's make something
                <br />
                worth framing.
              </h2>

              <p>
                Tell me about your date, your brand or your idea — I usually
                reply within 24 hours.
              </p>

              <a
                className="email"
                href="mailto:hello@syb.studio"
              >
                contact@syb.studio
              </a>

                <a
                  className="whatsapp-link"
                  href="https://wa.me/message/C7WBEDY73CBVF1"
                  target="_blank"
                  rel="noreferrer"
                >
                  Prefer chat? Message me on WhatsApp →
                </a>

              <div className="socials">

                <a
                  href="https://www.instagram.com/_syb_photography"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  <InstagramIcon />
                </a>

                <a
                  href="https://wa.me/message/C7WBEDY73CBVF1"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                >
                  <WhatsAppIcon />
                </a>

              </div>

            </div>

            <form
              className="contact-form"
              onSubmit={handleSubmit}
            >

              <div className="form-row">

                <div className="field">
                  <label htmlFor="name">Name</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Your name"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                  />
                </div>

              </div>

              <div className="field">

                <label htmlFor="session">
                  Session type
                </label>

                <select id="session" name="session" required defaultValue="">
                  <option value="" disabled>
                    Choose one...
                  </option>
                  <option value="birthday">
                    Birthday
                  </option>
                  <option value="portrait">
                    Portrait
                  </option>
                  <option value="editorial">
                    Editorial
                  </option>
                  <option value="wedding">
                    Wedding
                  </option>
                  <option value="other">
                    Other
                  </option>
                </select>

              </div>

              <div className="field">

                <label htmlFor="message">
                  Message
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows="6"
                  placeholder="Tell me a little about your project..."
                  required
                ></textarea>

              </div>

              <button
                type="submit"
                className="submit-button"
              >
                {submitLabel}
              </button>

              {submitted === "sent" && (
                <p className="success-message">
                  WhatsApp is open in a new tab with your inquiry already
                  typed in — just press send there and I'll get back to
                  you within 24 hours.
                </p>
              )}

              {submitted === "copied" && (
                <p className="success-message">
                  WhatsApp is open in a new tab and your inquiry has been
                  copied to your clipboard — paste it into the message box
                  (Ctrl+V or long-press → Paste) and press send.
                </p>
              )}

              {submitted === "manual" && (
                <div className="success-message">
                  <p>
                    WhatsApp is open in a new tab. Copy your inquiry below
                    (tap the box to select all) and paste it into the chat:
                  </p>

                  <textarea
                    className="copy-fallback"
                    value={inquiryText}
                    readOnly
                    rows={6}
                    onFocus={(e) => e.currentTarget.select()}
                  />
                </div>
              )}

              {submitted === "error" && (
                <p className="success-message" role="alert">
                  Almost there — please fill in every field (with a valid
                  email address) and press Send inquiry again.
                </p>
              )}

            </form>

          </div>

        </section>

      </main>

      {/* ================= FOOTER ================= */}

      <footer className="footer">

        <div className="footer-top">

          <div className="footer-brand">
            <div className="footer-logo">
              <strong>SYB</strong>
              <span>PHOTOGRAPHER</span>
            </div>

            <p className="footer-tagline">
              Editorial, portrait and wedding photography built around light,
              mood and honest human moments. Based in Lagos — available for
              destination work worldwide.
            </p>

            <div className="socials footer-socials">
              <a
                href="https://www.instagram.com/_syb_photography"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </a>

              <a
                href="https://wa.me/message/C7WBEDY73CBVF1"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>

            <nav className="footer-nav">
              <button onClick={() => scrollTo("about")}>About</button>
              <button onClick={() => scrollTo("services")}>Services</button>
              <button onClick={() => scrollTo("work")}>Work</button>
              <button onClick={() => scrollTo("contact")}>Contact</button>
            </nav>
          </div>

          <div className="footer-col">
            <h4>Get in touch</h4>

            <a className="footer-email" href="mailto:contact@syb.studio">
              contact@syb.studio
            </a>

            <a
              className="footer-link"
              href="https://wa.me/message/C7WBEDY73CBVF1"
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp — replies within 24 hours →
            </a>

            <a
              className="footer-link"
              href="https://www.instagram.com/_syb_photography"
              target="_blank"
              rel="noreferrer"
            >
              @_syb_photography on Instagram ↗
            </a>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© 2026 SYB. All frames reserved.</p>

          <button onClick={() => scrollTo("home")}>
            Back to top ↑
          </button>
        </div>

      </footer>

      {/* ================= LIGHTBOX ================= */}

      {lightboxPhoto && (

        <div
          className="lightbox"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.title}
        >

          <span className="lightbox-counter">
            {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
            {String(activeGallery.photos.length).padStart(2, "0")}
          </span>

          <button
            className="lightbox-close"
            onClick={closeLightbox}
            aria-label="Close lightbox"
          >
            ×
          </button>

          {activeGallery.photos.length > 1 && (

            <>

              <button
                className="lightbox-nav lightbox-prev"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(-1);
                }}
                aria-label="Previous photograph"
              >
                ←
              </button>

              <button
                className="lightbox-nav lightbox-next"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(1);
                }}
                aria-label="Next photograph"
              >
                →
              </button>

            </>

          )}

          <div
            className="lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >

            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.alt}
            />

            <div className="lightbox-info">
              <div>
                <h3>{lightboxPhoto.title}</h3>
                <p>
                  {activeGallery.name} · {lightboxPhoto.year}
                </p>
              </div>

              <span>
                SYB
              </span>
            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default App;
