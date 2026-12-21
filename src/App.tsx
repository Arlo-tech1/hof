import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
} from "lucide-react";
import heroPortrait from "../assets/media/hero-portrait-cutout.webp";
import aboutOnset from "../assets/media/about-onset.webp";
import EliasAuthorHero from "./components/ui/elias-author-hero";
import ConstellationGrid from "./components/ui/constellation-grid";
import Collections from './components/collections';
import PhotoViewer from './components/photo-viewer';
import GuidelineFanPreloader from "./components/ui/guideline-fan-preloader";
import IrisScroll from "./components/ui/iris-scroll";
import OrbitSlider, { type OrbitSlide } from "./components/ui/orbit-slider";
import { HofWordmark } from "./components/brand-mark";
import SiteFooter from "./components/site-footer";
import PageMotion, { RevealHeading } from './components/page-motion';
import SiteNavigation from './components/site-navigation';
import BackToTop from './components/back-to-top';
import './portfolio.css';
import InquiryFeedback from './components/inquiry-feedback';
import { preferredDateLabel, todayLocal } from './lib/booking';
import { galleries as galleryData } from "./data/galleries.js";

type Photo = {
  id: string;
  title: string;
  year?: string;
  src: string;
  alt: string;
  placeholder?: boolean;
};

type Gallery = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  cover: string;
  photos: Photo[];
};

const galleries = galleryData as Gallery[];
const allPhotos = galleries.flatMap((gallery) =>
  gallery.photos
    .filter((photo) => !photo.placeholder)
    .map((photo) => ({ ...photo, galleryId: gallery.id, galleryName: gallery.name })),
);
const realPhotos = allPhotos.map((photo) => photo.src);
const fanPhotos = realPhotos.slice(0, 7);
const heroBooks = galleries.map((gallery) => ({
  label: gallery.name,
  title: gallery.tagline,
  src: gallery.cover,
  alt: gallery.photos.find((photo) => photo.src === gallery.cover)?.alt || gallery.name,
  topics: [gallery.name],
  coverLines: [gallery.name, 'Stories'],
  art: 'days' as const,
  colors: { cover: '#131516', type: '#FFFFFF', spine: '#008080' },
  chapter: 'The collection',
  chapterTitle: gallery.tagline,
  text: gallery.description,
}));
const orbitSlides: OrbitSlide[] = allPhotos.map((photo) => ({
  src: photo.src,
  alt: photo.alt,
  title: photo.title,
  tags: photo.year ? [photo.galleryName, photo.year, "HOF"] : [photo.galleryName, "HOF"],
  caption: photo.year ? photo.galleryName + " · " + photo.year : photo.galleryName,
}));

const services = [
  {
    number: "01",
    title: "Portraits",
    description: "Personal, studio, and environmental portraits shaped around the person in front of the lens.",
    detail: "Studio · Environmental · Personal brand",
  },
  {
    number: "02",
    title: "Editorial",
    description: "Fashion and commercial imagery made for campaigns, lookbooks, and visual storytelling.",
    detail: "Campaigns · Lookbooks · Commercial",
  },
  {
    number: "03",
    title: "Celebrations",
    description: "Weddings, birthdays, and the honest moments that make a day feel like your own.",
    detail: "Weddings · Birthdays · Destination",
  },
];

const whatsappNumber = "2349034129372";
const whatsappFallback = "https://wa.me/message/C7WBEDY73CBVF1";
type SubmitStatus = "" | "sent" | "copied" | "manual" | "error";
type LightboxState = { galleryId: string; index: number } | null;


export default function App() {
  const [heroReady, setHeroReady] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxState>(null);
  const [submitted, setSubmitted] = useState<SubmitStatus>("");
  const [inquiryText, setInquiryText] = useState("");

  const activeGallery = lightbox
    ? galleries.find((gallery) => gallery.id === lightbox.galleryId) || null
    : null;
  const activePhotos = useMemo(() => activeGallery?.photos.filter(photo => !photo.placeholder) || [], [activeGallery]);

  const formLabel = useMemo(() => {
    if (submitted === "copied") return "Inquiry copied";
    if (submitted === "error") return "Complete the form to send";
    if (submitted === 'manual') return 'Copy your inquiry';
    if (submitted) return "WhatsApp opened";
    return "Send inquiry";
  }, [submitted]);

  const openPhoto = (galleryId: string, index: number) => setLightbox({ galleryId, index });
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const sessionValue = String(data.get("session") || "").trim();
    const message = String(data.get("message") || "").trim();
    const date = String(data.get('date') || '').trim();
    const location = String(data.get('location') || '').trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailOk || !sessionValue || !message || !location || (date && date < todayLocal())) {
      setSubmitted("error");
      return;
    }

    const session = form.elements.namedItem("session") as HTMLSelectElement | null;
    const service = session?.selectedOptions[0]?.text || sessionValue;
    const text = [
      "Hello House of Fatoba, I would like to make an inquiry.",
      "",
      "Name: " + name,
      "Email: " + email,
      "Service: " + service,
      'Preferred date: ' + preferredDateLabel(date),
      'Location: ' + location,
      "",
      "Additional details:",
      message,
    ].join("\n");
    const url = whatsappNumber
      ? "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(text)
      : whatsappFallback;
    const opened = window.open("about:blank", "_blank");

    if (opened) {
      opened.opener = null;
      opened.location.replace(url);
      setSubmitted("sent");
      window.setTimeout(() => setSubmitted(""), 7000);
      return;
    }

    setInquiryText(text);
    try {
      await navigator.clipboard.writeText(text);
      setSubmitted("copied");
      window.setTimeout(() => setSubmitted(""), 8000);
    } catch {
      setSubmitted("manual");
    }
  };

  const site = (
    <div className="site-shell">
      <ConstellationGrid global className="site-constellation-background" />
      <PageMotion enabled={heroReady} locked={!!lightbox} />
      <SiteNavigation ready={heroReady} onInquiry={handleSubmit} formLabel={formLabel} feedback={<InquiryFeedback status={submitted} text={inquiryText} id='nav-copy-fallback' />} />
      <main>
          <EliasAuthorHero
            ready={heroReady}
            brand={{ name: "HOF", href: "#home", expanded: "HOUSE OF FATOBA" }}
            navLinks={{
              left: [{ label: "Work", href: "#work" }, { label: "About", href: "#about" }],
              right: [{ label: "Services", href: "#services" }, { label: "Contact", href: "#contact" }],
            }}
            navCta={{ label: "Book a shoot", href: "#contact" }}
            navStatus={{ label: "Now booking", detail: "Lagos & destination" }}
            name={{ first: "HOUSE OF", last: "FATOBA" }}
            intro={{
              roles: ["Photography", "Lagos & destination"],
              headline: ["Photographs", "with feeling."],
              description: "Portraits, celebrations and editorial stories, made with people in mind.",
            }}
            portrait={{
              src: heroPortrait,
              alt: "House of Fatoba photographer, standing with arms crossed",
              width: 1122,
              height: 1402,
            }}
            books={heroBooks}
            bookCard={{ href: '#collections', open: 'Open album', close: 'Close and show next album', folio: '1' }}
            letter={{
              eyebrow: "A NOTE TO THE NEXT STORY",
              greeting: "Dear next frame,",
              stamp: <HofWordmark alt="" />,
              postmark: 'House of Fatoba',
              seal: <HofWordmark alt="" />,
              sealing: 'A story worth keeping',
              counter: 'Note',
              messages: ["Let's make something worth keeping.", "The best photographs begin with you being yourself.", "Your story deserves to be seen, felt, and remembered."],
            }}
            socialLinks={[
              { label: "Instagram", href: "https://www.instagram.com/_syb_photography" },
              { label: "WhatsApp", href: whatsappFallback },
            ]}
          />

        <IrisScroll
          text="Every frame holds a little more."
          at={4}
          image={{
            src: galleries.find((gallery) => gallery.id === "eveningwear")!.cover,
            alt: "Woman in a black evening gown with a lavender ruffled train",
          }}
          length={1.25}
          ground="transparent"
          ink="var(--site-ink)"
          className="home-iris"
        >
          <div className="iris-outro-content">
            <span className="section-kicker">A story opens</span>
            <h2>Look a little closer.</h2>
            <p>Portraits, celebrations, and editorial photographs made with care.</p>
            <a href="#work" className="iris-outro-link">Explore selected work<ArrowRight size={17} /></a>
          </div>
        </IrisScroll>

        <section className="work-section" id='work' aria-labelledby="work-title" data-nav-theme='light' data-section-flow>
          <div className="section-heading work-heading" data-flow-content>
            <div>
              <p className="section-kicker" data-reveal><span /> SELECTED WORK</p>
              <RevealHeading id='work-title' lines={['A closer look', 'at the work.']} />
            </div>
            <p className="section-summary" data-reveal>A collection of portraits and stories, capturing real people, meaningful moments, and lasting feeling.</p>
          </div>
          <div className="orbit-wrap" data-reveal data-nav-theme='dark'>
            <OrbitSlider slides={orbitSlides} interval={7.5} duration={1.2} className="hof-orbit-slider" onOpenSlide={index => {
              const photo = allPhotos[index];
              const gallery = galleries.find(item => item.id === photo.galleryId)!;
              openPhoto(gallery.id, gallery.photos.filter(item => !item.placeholder).findIndex(item => item.id === photo.id));
            }} />
          </div>

          <Collections onPhoto={openPhoto} />
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title" data-nav-theme='light' data-section-flow>
          <div className="about-image-wrap" data-reveal data-parallax data-flow-content>
            <img src={aboutOnset} alt="The House of Fatoba photographer preparing a shoot" loading="lazy" />
            <span className="about-image-caption">ON SET / HOUSE OF FATOBA</span>
          </div>
          <div className="about-copy" data-flow-content>
            <p className="section-kicker" data-reveal><span /> ABOUT THE STUDIO</p>
            <RevealHeading id='about-title' lines={['Made with', 'people in mind.']} />
            <p className="about-description" data-reveal>
              House of Fatoba builds portrait, editorial, and wedding photography around light, composition, and honest human moments. Each session is designed to feel effortless while leaving a strong visual memory.
            </p>
            <ul className="about-list" data-reveal-group>
              <li><Check size={15} aria-hidden="true" /> Natural direction, without stiff poses</li>
              <li><Check size={15} aria-hidden="true" /> Cinematic light and colour, graded by hand</li>
              <li><Check size={15} aria-hidden="true" /> Clear planning from the first conversation</li>
            </ul>
            <a href="#contact" className="text-link" data-reveal>Tell me about your idea<ArrowRight size={16} /></a>
          </div>
        </section>

        <section className="services-section" id="services" aria-labelledby="services-title" data-nav-theme='light' data-section-flow>
          <div className="section-heading services-heading" data-flow-content>
            <div>
              <p className="section-kicker" data-reveal><span /> SERVICES</p>
              <RevealHeading id='services-title' lines={['The work we can', <em key='em'>make together.</em>]} />
            </div>
            <p className="section-summary" data-reveal>From a single portrait to a full day of celebration, every session begins with a conversation.</p>
          </div>
          <div className="service-list" data-reveal-group>
            {services.map((service) => (
              <a className="service-row" href="#contact" key={service.number}>
                <span className="service-number">{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <span className="service-detail">{service.detail}</span>
                <ArrowUpRight className="service-arrow" size={19} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title" data-nav-theme='light' data-section-flow>
          <div className="contact-intro">
            <p className="section-kicker" data-reveal><span /> GET IN TOUCH</p>
            <RevealHeading id='contact-title' lines={["Let's make", 'something worth', <em key='em'>framing.</em>]} />
            <p data-reveal>Tell me about your date, your brand, or your idea. I usually reply within 24 hours.</p>
            <a href="mailto:contact@syb.studio" className="contact-email">contact@syb.studio<ArrowUpRight size={15} /></a>
            <a href={whatsappFallback} className="contact-whatsapp" target="_blank" rel="noreferrer">Prefer chat? Message me on WhatsApp<ArrowRight size={15} /></a>
          </div>

          <form className="contact-form" onSubmit={handleSubmit} data-reveal-group>
            <div className="form-row">
              <div className="field">
                <label htmlFor="name">Name</label>
                <input id="name" name="name" type="text" placeholder="Your name" autoComplete="name" required />
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
              </div>
            </div>
            <div className="field">
              <label htmlFor="session">Session type</label>
              <select id="session" name="session" defaultValue="" required>
                <option value="" disabled>Choose a session</option>
                <option value="portrait">Portrait</option>
                <option value="editorial">Editorial</option>
                <option value="birthday">Birthday</option>
                <option value="wedding">Wedding</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-row">
              <div className="field"><label htmlFor="date">Preferred date <span className="field-optional">(optional)</span></label><input id="date" name="date" type="date" min={todayLocal()} /><small>Leave blank if your date is flexible.</small></div>
              <div className="field"><label htmlFor="location">Shoot location</label><input id="location" name="location" placeholder="City or venue" autoComplete="off" required /></div>
            </div>
            <div className="field">
              <label htmlFor="message">A little about the story</label>
              <textarea id="message" name="message" rows={5} placeholder="Date, location, idea — anything you already know." required />
            </div>
            <button type="submit" className="submit-button">
              {formLabel}{submitted === "sent" || submitted === "copied" ? <Check size={16} /> : <ArrowRight size={17} />}
            </button>
            <InquiryFeedback status={submitted} text={inquiryText} id="copy-fallback" />
          </form>
        </section>
      </main>

      <SiteFooter />
      <BackToTop ready={heroReady} />

      {lightbox && activeGallery ? <PhotoViewer photos={activePhotos} index={lightbox.index} collection={activeGallery.name} onChange={index => setLightbox(current => current && { ...current, index })} onClose={() => setLightbox(null)} /> : null}
    </div>
  );

  return (
    <GuidelineFanPreloader
      logo={<HofWordmark alt="" />}
      title="House of Fatoba"
      headline="PHOTO STORY"
      scenes={1}
      loop={false}
      onComplete={() => setHeroReady(true)}
      duration={3.35}
      images={fanPhotos}
      labels={{
        top: ["HOF / Lagos", "House of Fatoba", "Plate 01"],
        bottom: ["A photo story", "Portraits / moments"],
        cube: ["House of Fatoba", "Portraits", "Plate 02"],
        cubeNote: ["Made with people"],
        cubeSide: ["Lagos", "Photo studio", "Take 02"],
        ring: ["Four collections", "Plate 03", "Photo ring"],
        ringNote: ["Portraits", "Stories"],
        ringSide: ["Made with care", "HOF / Lagos"],
        print: ["Front / Back", "Plate 04", "One story"],
        printNote: ["Light / feeling", "House of Fatoba"],
      }}
      counterLabel=""
      place="Lagos"
      region="Nigeria"
      paper="#131516"
      ink="#FFFFFF"
      accent="#008080"
      height="100svh"
      fontHref={null}
    >
      {site}
    </GuidelineFanPreloader>
  );
}
