import { useEffect, useState } from "react";
import "./App.css";

// Local, optimized media — generated from src-media/ via `npm run images`.
// 1.png (owner headshot) -> hero, 13.png (owner on set) -> about,
// 2.png–12.png -> selected work.
import heroPortrait from "../assets/media/hero-portrait.webp";
import aboutOnset from "../assets/media/about-onset.webp";
import work01 from "../assets/media/work-01.webp";
import work02 from "../assets/media/work-02.webp";
import work03 from "../assets/media/work-03.webp";
import work04 from "../assets/media/work-04.webp";
import work05 from "../assets/media/work-05.webp";
import work06 from "../assets/media/work-06.webp";
import work07 from "../assets/media/work-07.webp";
import work08 from "../assets/media/work-08.webp";
import work09 from "../assets/media/work-09.webp";
import work10 from "../assets/media/work-10.webp";
import work11 from "../assets/media/work-11.webp";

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

const portfolio = [
  {
    id: 1,
    title: "White Light — Studio",
    category: "Editorial",
    year: "2025",
    image: work01,
  },
  {
    id: 2,
    title: "Rose Quartz",
    category: "Editorial",
    year: "2025",
    image: work02,
  },
  {
    id: 3,
    title: "Warm Tone Study",
    category: "Portrait",
    year: "2024",
    image: work03,
  },
  {
    id: 4,
    title: "Crimson Muse",
    category: "Editorial",
    year: "2024",
    image: work04,
  },
  {
    id: 5,
    title: "The Gentleman",
    category: "Editorial",
    year: "2025",
    image: work05,
  },
  {
    id: 6,
    title: "Pinstripe Poise",
    category: "Editorial",
    year: "2025",
    image: work06,
  },
  {
    id: 7,
    title: "Reach",
    category: "Editorial",
    year: "2024",
    image: work07,
  },
  {
    id: 8,
    title: "Rose Quartz II",
    category: "Editorial",
    year: "2025",
    image: work08,
  },
  {
    id: 9,
    title: "Monochrome Muse",
    category: "Portrait",
    year: "2024",
    image: work09,
  },
  {
    id: 10,
    title: "Pretty in Pink",
    category: "Portrait",
    year: "2024",
    image: work10,
  },
  {
    id: 11,
    title: "Roses & Rouge",
    category: "Editorial",
    year: "2025",
    image: work11,
  },
];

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

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  // Category filter for the Selected Work grid. "All" (default) shows every
  // project; set via setActiveFilter if/when filter buttons are added.
  const [activeFilter, setActiveFilter] = useState("All");
  const filteredPortfolio =
    activeFilter === "All"
      ? portfolio
      : portfolio.filter((item) => item.category === activeFilter);

  useEffect(() => {
    document.body.style.overflow = selectedImage ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedImage]);

  const scrollTo = (id) => {
    setMenuOpen(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);

    setTimeout(() => {
      setSubmitted(false);
    }, 5000);
  };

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

          <button
            className="header-cta"
            onClick={() => scrollTo("contact")}
          >
            Book a session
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
                <strong>8 yrs</strong>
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

          <div className="work-heading">

            <h2>
              A quiet study of light and people.
            </h2>

          </div>

          <div className="portfolio-grid">

            {filteredPortfolio.map((item) => (

              <article
                className="portfolio-card"
                key={item.id}
                onClick={() => setSelectedImage(item)}
              >

                <div className="portfolio-image-wrapper">

                  <img
                    src={item.image}
                    alt={item.title}
                    className="portfolio-image"
                  />

                  <div className="portfolio-overlay">
                    <span>View project</span>
                    <span>↗</span>
                  </div>

                </div>

                <div className="portfolio-info">
                  <div>
                    <h3>{item.title}</h3>
                    <p>
                      {item.category} · {item.year}
                    </p>
                  </div>

                  <span className="portfolio-arrow">↗</span>
                </div>

              </article>

            ))}

            {filteredPortfolio.length === 0 && (
              <p className="portfolio-empty">
                No projects in this category yet — new work is on the way.
              </p>
            )}

          </div>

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
                    type="text"
                    placeholder="Your name"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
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

                <select id="session" required defaultValue="">
                  <option value="" disabled>
                    Choose one...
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
                  rows="6"
                  placeholder="Tell me a little about your project..."
                  required
                ></textarea>

              </div>

              <button
                type="submit"
                className="submit-button"
              >
                {submitted ? "Inquiry sent ✓" : "Send inquiry"}
              </button>

              {submitted && (
                <p className="success-message">
                  Thanks for reaching out. I'll get back to you within
                  24 hours.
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

      {selectedImage && (

        <div
          className="lightbox"
          onClick={() => setSelectedImage(null)}
        >

          <button
            className="lightbox-close"
            onClick={() => setSelectedImage(null)}
          >
            ×
          </button>

          <div
            className="lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >

            <img
              src={selectedImage.image}
              alt={selectedImage.title}
            />

            <div className="lightbox-info">
              <div>
                <h3>{selectedImage.title}</h3>
                <p>
                  {selectedImage.category} · {selectedImage.year}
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
