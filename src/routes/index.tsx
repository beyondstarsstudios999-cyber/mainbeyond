import { createFileRoute, Link } from "@tanstack/react-router";
import { SocialLinks } from "../components/SocialLinks";
import { ServicesMarquee } from "../components/ServicesMarquee";
import { FloatingWhatsApp } from "../components/FloatingWhatsApp";
import { useCaptcha } from "../components/useCaptcha";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { AnimationItem } from "lottie-web";
import useEmblaCarousel from "embla-carousel-react";
import Fade from "embla-carousel-fade";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BeyondStars Studios — Affordable Prices" },
      {
        name: "description",
        content:
          "Graphic design, photography, videography and wedding packages from BeyondStars Studios. Clear 2026 rates in ZAR, from R150.",
      },
      { property: "og:title", content: "BeyondStars Studios — Affordable Prices" },
      {
        property: "og:description",
        content:
          "Design, print, photography, film and wedding rates — priced plainly for the 2026 season.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Anton&family=Caveat:wght@500&family=Dancing+Script:wght@700&family=Open+Sans:wght@400;600;800&family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600;700&display=swap",
      },
      { rel: "stylesheet", href: "/beyondstars.css" },
    ],
  }),
  component: Index,
});

const LOGO_URL = "/assets/beyondstars-logo-gold-2026-oct09.svg";
const WHATSAPP_ICON_URL = "/assets/whatsapp-icon.png";

const LOGO_MOBILE_URL = LOGO_URL;

const Wordmark = () => (
  <>
    <img src={LOGO_URL} alt="BeyondStars Studios" className="brand-logo brand-logo-desktop" />
    <img src={LOGO_MOBILE_URL} alt="BeyondStars Studios" className="brand-logo brand-logo-mobile" />
  </>
);

const HERO_SLIDES = [
  { src: "/assets/slides/campaign-wedding-2026-oct08.webp", thumb: "/assets/slides/campaign-wedding-2026-oct08-thumb.webp", alt: "Affordable wedding photography and videography packages", apply: "/services/weddings#request", buttonBottom: "39%" },
  { src: "/assets/slides/campaign-umemulo-2026-oct08.webp", thumb: "/assets/slides/campaign-umemulo-2026-oct08-thumb.webp", alt: "Affordable Umemulo photography and videography packages", apply: "/services/photography?option=Umemulo%20Photo%20%2B%20Video#request", buttonBottom: "37%" },
  { src: "/assets/slides/campaign-graduation-2026-oct08.webp", thumb: "/assets/slides/campaign-graduation-2026-oct08-thumb.webp", alt: "Affordable cap and gown graduation photography packages", apply: "/services/photography?option=Graduation%20Photoshoot#request", buttonBottom: "31%" },
  { src: "/assets/slides/campaign-kiddies-2026.webp", thumb: "/assets/slides/campaign-kiddies-2026-thumb.webp", alt: "Affordable kiddies photography packages", apply: "/services/photography?option=Kids%20Photoshoot#request", buttonBottom: "35%" },
  { src: "/assets/slides/campaign-matric-2026-oct08.webp", thumb: "/assets/slides/campaign-matric-2026-oct08-thumb.webp", alt: "Affordable matric dance photography and videography packages", apply: "/services/photography?option=Matric%20Dance%20Photo%20%2B%20Video#request", buttonBottom: "34%" },
];

const SLIDE_SOUND_URL = "/assets/sfx/camera-shutter-2026-oct09.mp3";

function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [transitionPlugins] = useState(() => [Fade()]);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroInViewRef = useRef(true);
  const soundRef = useRef<HTMLAudioElement | null>(null);
  const [carouselRef, carousel] = useEmblaCarousel({
    loop: true,
    align: "start",
    duration: reducedMotion ? 0 : 35,
  }, transitionPlugins);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(preference.matches);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion();
    updateVisibility();
    preference.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      preference.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(
      (entries) => {
        heroInViewRef.current = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.25 }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  // Browsers block audio until the first user gesture; create the sound up
  // front and unlock it on the first pointer/key interaction anywhere.
  useEffect(() => {
    const sound = new Audio(SLIDE_SOUND_URL);
    sound.preload = "auto";
    soundRef.current = sound;
    let unlocked = false;
    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      sound.muted = true;
      void sound
        .play()
        .then(() => {
          sound.pause();
          sound.currentTime = 0;
          sound.muted = false;
        })
        .catch(() => {
          unlocked = false;
          sound.muted = false;
        });
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      sound.pause();
      soundRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!carousel) return;
    const playSlideSound = () => {
      if (!heroInViewRef.current || document.hidden) return;
      const sound = soundRef.current;
      if (!sound || sound.muted) return;
      sound.currentTime = 0;
      void sound.play().catch(() => {
        // Still gesture-blocked; skip silently.
      });
    };
    const onSelect = () => {
      setActive(carousel.selectedScrollSnap());
      playSlideSound();
    };
    const onPointerDown = () => setDragging(true);
    const onPointerUp = () => setDragging(false);
    setActive(carousel.selectedScrollSnap());
    carousel.on("select", onSelect).on("reInit", onSelect);
    carousel.on("pointerDown", onPointerDown).on("pointerUp", onPointerUp);
    return () => {
      carousel.off("select", onSelect).off("reInit", onSelect);
      carousel.off("pointerDown", onPointerDown).off("pointerUp", onPointerUp);
    };
  }, [carousel]);

  useEffect(() => {
    if (!carousel || hovered || focused || dragging || hidden || reducedMotion) return;
    const timer = window.setTimeout(() => carousel.scrollNext(), 6000);
    return () => window.clearTimeout(timer);
  }, [carousel, active, hovered, focused, dragging, hidden, reducedMotion]);

  return (
    <section
      ref={heroRef}
      className={hovered || focused || dragging || hidden ? "media-hero is-paused" : "media-hero"}
      role="region"
      aria-roledescription="carousel"
      aria-label="BeyondStars photography services"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          if (event.key === "ArrowLeft") carousel?.scrollPrev();
          else carousel?.scrollNext();
        }
      }}
    >
      <div className="media-hero-stage">
        <div className="media-hero-viewport" ref={carouselRef}>
          <div className="media-hero-track" aria-live={focused ? "polite" : "off"}>
            {HERO_SLIDES.map((slide, index) => (
              <div
                key={slide.src}
                className={index === active ? "media-hero-slide is-active" : "media-hero-slide"}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${HERO_SLIDES.length}`}
                aria-hidden={index !== active}
              >
                <img src={slide.src} alt={slide.alt} loading="eager" decoding="async" draggable={false} />
                {index === active && (
                  <a
                    href={slide.apply}
                    className="intro-button intro-button-gold"
                    style={{
                      position: "absolute",
                      left: "50%",
                      bottom: slide.buttonBottom, // sits just above the title on this picture
                      transform: "translateX(-50%)",
                      zIndex: 2,
                      pointerEvents: "auto",
                      whiteSpace: "nowrap",
                      minHeight: 0,
                      minWidth: 0,
                      padding: "clamp(5px, 0.8vw, 12px) clamp(12px, 2vw, 28px)",
                      fontSize: "clamp(11px, 1.2vw, 16px)",
                    }}
                  >
                    Book now
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
        <Button variant="ghost" size="icon" className="carousel-arrow carousel-arrow-prev p-0" onClick={() => carousel?.scrollPrev()} aria-label="Previous slide">
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="icon" className="carousel-arrow carousel-arrow-next p-0" onClick={() => carousel?.scrollNext()} aria-label="Next slide">
          <ChevronRight aria-hidden="true" />
        </Button>
        <div className="carousel-thumbnails" aria-label="Choose a slide">
          {HERO_SLIDES.map((slide, index) => (
            <Button
              variant="ghost"
              key={slide.src}
              className={index === active ? "carousel-thumbnail is-active h-auto" : "carousel-thumbnail h-auto"}
              onClick={() => carousel?.scrollTo(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={index === active ? "true" : undefined}
            >
              <img src={slide.thumb} alt="" loading="lazy" />
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}

function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
      return;
    }
    void video.play().catch(() => {});
  }, []);

  return (
    <section className="video-hero" aria-label="BeyondStars Studios showreel">
      <video
        ref={videoRef}
        className="video-hero-media"
        poster="/assets/hero-rider-poster.webp"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-hidden="true"
      >
        <source src="/assets/hero-rider.webm" type="video/webm" />
        <source src="/assets/hero-rider.mp4" type="video/mp4" />
      </video>
      <div className="video-hero-shade" aria-hidden="true" />
      <h1 className="video-hero-copy">
        <img
          src="/assets/hero-headline.svg"
          alt="Design, shot &amp; framed beyond the usual."
          width={5112}
          height={1008}
          decoding="async"
        />
      </h1>
    </section>
  );
}

function IntroAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let animation: AnimationItem | null = null;
    let cancelled = false;

    void import("lottie-web").then(({ default: lottie }) => {
      if (cancelled || !containerRef.current) return;
      const loadedAnimation = lottie.loadAnimation({
        container: containerRef.current,
        renderer: "svg",
        loop: true,
        autoplay: true,
        path: "/assets/hero-animation.json",
        rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
      });
      animation = loadedAnimation;
    });

    return () => {
      cancelled = true;
      animation?.destroy();
    };
  }, []);

  return <div ref={containerRef} className="intro-animation" aria-hidden="true" />;
}

function StudioIntro({ onQuote }: { onQuote: () => void }) {
  return (
    <section className="studio-intro" aria-label="BeyondStars Studios overview">
      <div className="studio-intro-inner">
        <p className="studio-intro-copy">
          BeyondStars Studios is a one-stop creative house —<br />
          graphic design, photography, videography and weddings.<br />
          Priced plainly below so you know exactly what you&apos;re booking.
        </p>
        <div className="studio-intro-actions">
          <button className="intro-button intro-button-gold" onClick={onQuote}>Get a quotation</button>
          <Link className="intro-button intro-button-navy" to="/design">See the price list</Link>
        </div>
        <div className="intro-rate-strip" aria-label="Service overview">
          <div><b>7</b><span>Design &amp; print<br />rates</span></div>
          <div><b>5</b><span>Photography<br />sessions</span></div>
          <div><b>5</b><span>Film &amp; wedding<br />packages</span></div>
          <div><b>R150</b><span>Starting rate</span></div>
        </div>
        <IntroAnimation />
      </div>
    </section>
  );
}

const PHONE = "067 233 8490";
const PHONE_TEL = "+27672338490";
const WA_LINK = "https://wa.me/27672338490";
const EMAIL = "hilton@beyondstars.co.za";

const QUOTE_SERVICES: Array<[string, number, string?]> = [
  ["Banner Design", 300],
  ["Album Artwork", 450],
  ["Flyer / Poster Design", 250],
  ["Welcome Board / Business Card", 150],
  ["Large-format Design (100–500mm)", 250],
  ["Large-format Design (500–1000mm)", 450],
  ["Large-format Design (1000–3000mm)", 600],
  ["Studio Session", 1200, "/hr"],
  ["Kids Photoshoot", 750, "/hr"],
  ["Graduation Photoshoot", 750, "/hr"],
  ["Adult Photoshoot", 1200, "/hr"],
  ["Corporate Portraits", 5700, "/hr"],
  ["Website (starting rate)", 1200, "+"],
  ["Music Video", 6000, "+"],
  ["Wedding Invitation Motion", 500],
  ["Wedding Photography Only", 3500, "/hr"],
  ["Wedding Videography Only", 5000, "/hr"],
  ["Wedding Photo + Video (6 hrs)", 9000],
  ["White Wedding Package 1 — 2 cameras, 6 hrs, 1 light", 15000],
  ["White Wedding Package 2 — 3 cameras, drone, 2 lights", 22000],
];

const QUOTE_SERVICE_GROUPS = [
  { title: "Design & Print", services: QUOTE_SERVICES.slice(0, 7) },
  { title: "Photography, Film & Digital", services: QUOTE_SERVICES.slice(7) },
];

type Faq = { q: string; a: string };

// The first four are always visible; the rest open under "View more questions".
const FAQS_MAIN: Faq[] = [
  {
    q: "What services do you offer?",
    a: "We offer graphic design and print, photography, videography, weddings (photo, film or both), motion graphics and website design. Tap any service in the scrolling strip near the top of the page to see its pricing and request it.",
  },
  {
    q: "How do I get a quotation?",
    a: "Press “Get a quotation”, pick the services you need and send it to us. You can also open any service page and fill in its request form, or message us on WhatsApp and we’ll quote you from there.",
  },
  {
    q: "Do I have to pay a deposit?",
    a: "Yes. A deposit is mandatory to begin any booking, and it secures your date or design slot. Our wedding special, for example, is secured with a R1 500 booking deposit.",
  },
  {
    q: "How do I pay?",
    a: "By bank transfer. Our banking details are in the booking section just below, and we can also send them to you on WhatsApp or email.",
  },
];

const FAQS_MORE: Faq[] = [
  {
    q: "When do I receive my final files?",
    a: "High-quality vectors, images, designs and videos are delivered once full payment has been received.",
  },
  {
    q: "How does payment work for the wedding special?",
    a: "It is paid in three steps: the R1 500 booking deposit that secures your date, R4 000 on the event day before the shoot, and R3 000 when your project is ready.",
  },
  {
    q: "Are travel and accommodation included?",
    a: "Not on our wedding special. Transport, hospitality and accommodation are excluded if they are required for your venue.",
  },
  {
    q: "How long is the wedding coverage, and do you fly a drone?",
    a: "The wedding special covers a maximum of 6 hours. Drone shots are included, as long as the weather, venue permission and flying conditions allow it.",
  },
  {
    q: "Are your prices in rand, and do they change?",
    a: "All prices are in South African rand (ZAR) and are valid for the 2026 season. Custom projects are quoted once we know what you need.",
  },
  {
    q: "What is the fastest way to reach you?",
    a: `WhatsApp or call us on ${PHONE}, or email ${EMAIL}. WhatsApp usually gets the quickest reply.`,
  },
];

const FAQS: Faq[] = [...FAQS_MAIN, ...FAQS_MORE];

function FaqItem({ q, a }: Faq) {
  return (
    <details className="faq-item">
      <summary>
        <span>{q}</span>
        <span className="faq-icon" aria-hidden="true" />
      </summary>
      <div className="faq-answer">
        <p>{a}</p>
      </div>
    </details>
  );
}

function FaqList() {
  const [showMore, setShowMore] = useState(false);
  return (
    <div className="faq-list reveal">
      {FAQS_MAIN.map((f) => (
        <FaqItem key={f.q} {...f} />
      ))}

      {showMore && (
        <div id="faq-more-list" className="faq-more-list">
          {FAQS_MORE.map((f) => (
            <FaqItem key={f.q} {...f} />
          ))}
        </div>
      )}

      <div className="faq-item faq-more">
        <button
          type="button"
          className="faq-more-btn"
          aria-expanded={showMore}
          aria-controls="faq-more-list"
          onClick={() => setShowMore((v) => !v)}
        >
          <span>{showMore ? "Show fewer questions" : "View more questions"}</span>
          <span className={showMore ? "faq-icon faq-icon-open" : "faq-icon"} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

const formatR = (n: number) => `R${n.toLocaleString("en-ZA").replace(/,/g, " ")}`;

const WEDDING_PACKAGE_1 = "White Wedding Package 1 — 2 cameras, 6 hrs, 1 light";
const WEDDING_PACKAGE_2 = "White Wedding Package 2 — 3 cameras, drone, 2 lights";

function QuoteModal({ onClose, preselect }: { onClose: () => void; preselect?: string[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set(preselect ?? []));
  const toggle = (label: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  const total = QUOTE_SERVICES.filter(([l]) => selected.has(l)).reduce((s, [, p]) => s + p, 0);
  const chosen = QUOTE_SERVICES.filter(([l]) => selected.has(l));
  const summary = chosen.map(([l, p, suffix]) => `${l} — ${formatR(p)}${suffix ?? ""}`).join("\n");
  // Opened from "Book this package": list only that package.
  const booked = Boolean(preselect?.length);
  const groups = booked
    ? QUOTE_SERVICE_GROUPS.map((g) => ({
        ...g,
        services: g.services.filter(([l]) => preselect?.includes(l)),
      })).filter((g) => g.services.length)
    : QUOTE_SERVICE_GROUPS;
  const mailBody = encodeURIComponent(
    `Hi BeyondStars Studios,\n\nI'd like a quotation for:\n\n${summary || "(services)"}\n\nEstimated total: ${formatR(total)}\n\nThanks!`,
  );

  const captcha = useCaptcha();
  const [captchaError, setCaptchaError] = useState("");
  const sendEmail = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const href = e.currentTarget.href;
    const blocked = await captcha.check();
    setCaptchaError(blocked);
    if (!blocked) window.location.href = href;
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Get a quotation">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <h3 className="display">{booked ? "Your booking" : "Get a quotation"}</h3>
        <p className="modal-sub">
          {booked
            ? "Here is the package you chose. Send it straight to us."
            : "Tick what you need — your estimate adds up below, then send it straight to us."}
        </p>
        <div className="quote-list">
          {groups.map((group) => (
            <section className="quote-group" key={group.title} aria-label={group.title}>
              <h4 className="quote-group-title">{group.title}</h4>
              {group.services.map(([label, price, suffix]) => (
                <label key={label} className={selected.has(label) ? "quote-item selected" : "quote-item"}>
                  <span className="qi-label">
                    {!booked && (
                      <input type="checkbox" checked={selected.has(label)} onChange={() => toggle(label)} />
                    )}
                    {label}
                  </span>
                  <span className="qi-price">
                    {formatR(price)}
                    {suffix ?? ""}
                  </span>
                </label>
              ))}
            </section>
          ))}
        </div>
        <div className="quote-total">
          <span>Estimated total</span>
          <b className="mono">{formatR(total)}</b>
        </div>
        <p className="quote-note">
          {booked
            ? "Transport is quoted separately. Final quote confirmed by email."
            : "Hourly rates are billed per hour booked — final quote confirmed by email."}
        </p>
        {captcha.box}
        {captchaError && (
          <p className="quote-note" role="alert" style={{ color: "#b3261e" }}>
            {captchaError}
          </p>
        )}
        <a
          className="btn btn-primary"
          onClick={sendEmail}
          href={`mailto:${EMAIL}?subject=${encodeURIComponent("Quotation request — BeyondStars Studios")}&body=${mailBody}`}
        >
          Email this quote request
        </a>
        <a
          className="btn btn-ghost"
          style={{ marginTop: "10px", color: "var(--ink, #181410)", borderColor: "rgba(0,0,0,.35)" }}
          href={`tel:${PHONE_TEL}`}
        >
          Or call {PHONE}
        </a>
      </div>
    </div>
  );
}

const CONFETTI_COLORS = ["#d4af37", "#f1d98a", "#ffffff", "#f5e6b8", "#1c2a52", "#e8b4b8"];

// Lightweight canvas confetti. No libraries; cleans itself up; skipped for reduced-motion users.
function fireConfetti(): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return () => {};

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1200;";
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.scale(dpr, dpr);
  document.body.appendChild(canvas);

  type Piece = {
    x: number; y: number; vx: number; vy: number; size: number;
    rot: number; vr: number; color: string; round: boolean; life: number; wobble: number;
  };
  const pieces: Piece[] = [];
  const perSide = w < 600 ? 55 : 85;
  const make = (fromLeft: boolean): Piece => {
    const angle = ((fromLeft ? 55 : 125) + (Math.random() * 30 - 15)) * (Math.PI / 180);
    const speed = (h * 0.9) * (0.55 + Math.random() * 0.55);
    return {
      x: fromLeft ? w * 0.04 : w * 0.96,
      y: h * 0.95,
      vx: Math.cos(angle) * speed,
      vy: -Math.sin(angle) * speed,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 12,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      round: Math.random() < 0.25,
      life: 1,
      wobble: Math.random() * Math.PI * 2,
    };
  };
  for (let i = 0; i < perSide; i++) {
    pieces.push(make(true), make(false));
  }
  // A gentle shower from the top as well.
  for (let i = 0; i < perSide; i++) {
    pieces.push({
      x: Math.random() * w, y: -20 - Math.random() * h * 0.5,
      vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 120,
      size: 5 + Math.random() * 6, rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 8,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      round: Math.random() < 0.25, life: 1, wobble: Math.random() * Math.PI * 2,
    });
  }

  let raf = 0;
  let last = performance.now();
  const start = last;
  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    canvas.remove();
  };

  const frame = (now: number) => {
    if (stopped) return;
    const dt = Math.min((now - last) / 1000, 0.033); // clamp so tab switches never cause jumps
    last = now;
    const elapsed = (now - start) / 1000;
    ctx.clearRect(0, 0, w, h);

    let alive = 0;
    for (const p of pieces) {
      p.vy += 900 * dt;               // gravity
      p.vx *= 1 - 1.6 * dt;           // air drag
      p.vy *= 1 - 0.9 * dt;
      p.wobble += 6 * dt;
      p.x += (p.vx + Math.sin(p.wobble) * 25) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (elapsed > 2.6) p.life -= dt / 1.4; // fade out at the end
      if (p.life <= 0 || p.y > h + 30) continue;
      alive++;
      ctx.save();
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      }
      ctx.restore();
    }
    if (alive === 0 || elapsed > 6) return stop();
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return stop;
}

const GOOGLE_REVIEWS_URL = "https://share.google/3KcblV34yvtgXHxei";

// Copied word for word from the Google Business page, newest first.
const GOOGLE_REVIEWS = [
  { name: "HilCare Reacts", date: "Dec 21, 2026", rating: 5, text: "uNtswempu Boi!" },
  { name: "Cover King", date: "Dec 21, 2026", rating: 5, text: "aFFORDABLE AND pROFESSIONAL KEEP UP THE GREAT WORK" },
  { name: "Malificent Empire", date: "Aug 09, 2023", rating: 5, text: "You guys are the best❤️Keep up the great work" },
  { name: "Peter Montsho", date: "Jul 30, 2023", rating: 5, text: "Great service!!" },
  { name: "Zodwa Nyingwa", date: "Jul 30, 2023", rating: 5, text: "Affordable services 😉" },
];

function ReviewsSlider() {
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const total = Math.max(1, Math.ceil((el.scrollWidth - 4) / (el.clientWidth + 16)));
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
      setPages(total);
      setPage(atEnd ? total - 1 : Math.round(el.scrollLeft / (el.clientWidth + 16)));
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const go = (n: number) => {
    const el = track.current;
    el?.scrollTo({ left: n * (el.clientWidth + 16), behavior: "smooth" });
  };

  return (
    <div className="rv">
      <div className="rv-track" ref={track}>
        {GOOGLE_REVIEWS.map((r) => (
          <figure className="rv-card" key={r.name}>
            <div className="rv-top">
              <span className="rv-stars" role="img" aria-label={`${r.rating} out of 5 stars`}>
                <b>{r.rating}</b> {"★".repeat(r.rating)}
              </span>
              <span className="rv-date">{r.date}</span>
            </div>
            <blockquote>{r.text}</blockquote>
            <figcaption>
              <span className="rv-avatar" aria-hidden="true">
                {r.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
              </span>
              <span>{r.name}</span>
              <span className="rv-source">Google</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {pages > 1 && (
        <nav className="rv-pages" aria-label="Review pages">
          <button type="button" aria-label="Previous reviews" disabled={page === 0} onClick={() => go(page - 1)}>‹</button>
          {Array.from({ length: pages }, (_, i) => (
            <button type="button" key={i} aria-current={i === page ? "page" : undefined} onClick={() => go(i)}>
              {i + 1}
            </button>
          ))}
          <button type="button" aria-label="Next reviews" disabled={page === pages - 1} onClick={() => go(page + 1)}>›</button>
        </nav>
      )}
    </div>
  );
}

const WEDDING_SPECIAL_DISMISSED_KEY = "beyondstars-wedding-special-dismissed";
let weddingSpecialShownThisLoad = false;

function WeddingSpecialPromotion() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const popupAudioRef = useRef<AudioContext | null>(null);
  const confettiStopRef = useRef<(() => void) | null>(null);

  const celebrate = () => {
    confettiStopRef.current?.();
    confettiStopRef.current = fireConfetti();
  };

  useEffect(() => () => confettiStopRef.current?.(), []);

  useEffect(() => {
    const unlockAudio = () => {
      if (popupAudioRef.current || !window.AudioContext) return;
      const context = new window.AudioContext();
      popupAudioRef.current = context;
      void context.resume();
    };
    window.addEventListener("pointerdown", unlockAudio);
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
      void popupAudioRef.current?.close();
      popupAudioRef.current = null;
    };
  }, []);

  const playPopupSound = () => {
    const context = popupAudioRef.current;
    if (!context || context.state !== "running") return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, now);
    oscillator.frequency.exponentialRampToValueAtTime(360, now + 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.2);
  };

  useEffect(() => {
    // Show the offer once the visitor has scrolled past the hero, unless they already closed it
    // this session or it has already appeared during this page view.
    try {
      if (window.sessionStorage.getItem(WEDDING_SPECIAL_DISMISSED_KEY) === "yes") return;
    } catch {
      // The offer remains available if browser storage is disabled.
    }
    if (weddingSpecialShownThisLoad) return;
    const hero = document.querySelector(".video-hero");
    if (!hero) return;
    const showWhenPast = () => {
      // 100px allows for the header that covers the top of the screen.
      if (hero.getBoundingClientRect().bottom > 100) return;
      window.removeEventListener("scroll", showWhenPast);
      weddingSpecialShownThisLoad = true;
      setVisible(true);
      playPopupSound();
      celebrate();
    };
    window.addEventListener("scroll", showWhenPast, { passive: true });
    return () => window.removeEventListener("scroll", showWhenPast);
  }, []);

  const dismissTeaser = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(WEDDING_SPECIAL_DISMISSED_KEY, "yes");
    } catch {
      // Storage is optional.
    }
  };

  useEffect(() => {
    if (!detailsOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDetailsOpen(false);
      if (event.key === "Tab") {
        const dialog = dialogRef.current;
        const focusable = dialog?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        const first = focusable?.[0];
        const last = focusable?.[focusable.length - 1];
        if (!first || !last) {
          event.preventDefault();
        } else if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [detailsOpen]);


  return (
    <>
      {visible && !dismissed && (
        <aside className="wedding-special-teaser" aria-label="Wedding special offer">
          <Button
            type="button"
            variant="ghost"
            className="wedding-special-dismiss"
            aria-label="Dismiss wedding special"
            onClick={dismissTeaser}
          >
            <X aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="wedding-special-trigger"
            onClick={() => {
              playPopupSound();
              setDetailsOpen(true);
              celebrate();
            }}
            aria-haspopup="dialog"
            aria-label="Open the R8,500 Gauteng wedding special"
          >
            <img src="/assets/wedding-special-teaser-2027-v2.webp" alt="Wedding special: photography and videography, R8,500, valid until 6 March 2027" width={1024} height={1536} />
            <span className="wedding-special-teaser-copy">
              <strong>Wedding special</strong>
              <span>R8 500 · Gauteng</span>
              <span className="wedding-special-open">See the offer <span aria-hidden="true">↗</span></span>
            </span>
          </Button>
        </aside>
      )}

      {detailsOpen && (
        <div
          className="wedding-special-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDetailsOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            className="wedding-special-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wedding-special-title"
            tabIndex={-1}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="wedding-special-close"
              onClick={() => setDetailsOpen(false)}
              aria-label="Close wedding special details"
            >
              <X aria-hidden="true" />
            </Button>
            <div className="wedding-special-topline">
              <span>BeyondStars Studios</span>
              <span>Limited wedding offer</span>
            </div>
            <div className="wedding-special-heading">
              <p className="wedding-special-eyebrow">Photography &amp; videography · Gauteng only</p>
              <h2 id="wedding-special-title">Your day, beautifully remembered.</h2>
              <div className="wedding-special-price">
                <span className="wedding-special-was">Was R10 000</span>
                <strong>R8 500</strong>
                <span className="wedding-special-saving">Save R1 500</span>
              </div>
            </div>
            <div className="wedding-special-content">
              <section className="wedding-special-includes" aria-labelledby="special-includes-title">
                <div className="wedding-special-section-title">
                  <span>01</span>
                  <h3 id="special-includes-title">Included in your special</h3>
                </div>
                <ul>
                  <li><b>Couple interviews</b><span>1–2 minutes per person</span></li>
                  <li><b>Cinematic wedding film</b><span>20-minute edit</span></li>
                  <li><b>Drone shots</b><span>Weather, venue permission and safe flying conditions permitting</span></li>
                  <li><b>Wedding photographs</b><span>150 high-resolution, professionally colour-graded photos</span></li>
                  <li><b>Custom-designed A1 cover</b><span>You receive one A1-size picture on a USB, ready for printing. Printing itself is not included — we do not print for you.</span></li>
                  <li><b>Social highlight reel</b><span>1-minute edited reel</span></li>
                </ul>
              </section>
              <section className="wedding-special-payment" aria-labelledby="special-payment-title">
                <div className="wedding-special-section-title">
                  <span>02</span>
                  <h3 id="special-payment-title">Payment schedule</h3>
                </div>
                <div className="wedding-special-payment-steps">
                  <div><span>Booking deposit · secures your date</span><strong>R1 500</strong></div>
                  <div><span>On the event day · before the shoot</span><strong>R4 000</strong></div>
                  <div><span>When the project is ready</span><strong>R3 000</strong></div>
                </div>
              </section>
              <div className="wedding-special-notes">
                <p><b>Coverage</b><span>Maximum of 6 hours</span></p>
                <p><b>Travel &amp; stay</b><span>Transport, hospitality and accommodation are excluded if required.</span></p>
              </div>
            </div>
            <div className="wedding-special-footer">
              <p><span>Offer ends</span><strong>6 March 2027</strong></p>
              <Link to="/wedding-booking" className="wedding-special-cta">
                Reserve your date <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Index() {
  const [navOpen, setNavOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const packagesRef = useRef<HTMLDialogElement>(null);
  const [quotePreselect, setQuotePreselect] = useState<string[]>([]);
  const openQuote = (preselect: string[] = []) => {
    setQuotePreselect(preselect);
    setQuoteOpen(true);
  };

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    const safety = window.setTimeout(() => els.forEach((el) => el.classList.add("in")), 2500);
    return () => {
      io.disconnect();
      window.clearTimeout(safety);
    };
  }, []);

  const closeNav = () => setNavOpen(false);

  return (
    <>
      <header className="site">
        <div className="nav">
          <a href="#top" className="brand">
            <Wordmark />
          </a>
          <button
            className="nav-toggle"
            aria-label="Toggle menu"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((o) => !o)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <nav className={navOpen ? "links open" : "links"} onClick={closeNav}>
            <Link to="/design">Design</Link>
            <a href="#photography">Photography</a>
            <Link to="/gallery">Gallery</Link>
            <Link to="/portfolio">Portfolio</Link>
            <a href="#booking">Booking</a>
            <Link to="/contact">Contact</Link>
            <Link to="/about" className="nav-cta">
              About Us
            </Link>
          </nav>
        </div>
      </header>

      <main id="top">
        <HeroVideo />

        <ServicesMarquee />

        <StudioIntro onQuote={() => openQuote()} />

        <section className="clients-divider" aria-labelledby="clients-title">
          <div className="wrap">
            <h2 id="clients-title" className="clients-heading">
              <img
                src="/assets/clients-heading.svg"
                alt="Our clients: brands that trust BeyondStars Studios"
                width={3330}
                height={864}
              />
            </h2>
            <div className="clients-strip">
              <div className="clients-track">
                <img
                  src="/assets/clients-strip.webp"
                  alt="Logos of BeyondStars Studios clients: Kasie FM, TH, New Market Motor Co., 1010 Grilled Chicken, Little Dolphins Learning Centre, Munchie-Munchie the Puppet, EASY and Tlouco"
                  width={1514}
                  height={129}
                  loading="lazy"
                />
                <img src="/assets/clients-strip.webp" alt="" aria-hidden="true" width={1514} height={129} loading="lazy" />
              </div>
            </div>
          </div>
        </section>

        <div className="clients-spacer" aria-hidden="true" />

        <section id="wedding" className="wedding">
          <div className="wrap">
            <div className="wedding-hero reveal">
              <img
                className="wedding-bg"
                src="/assets/white-wedding.png"
                alt="Bride and groom cutting their white wedding cake"
              />
              <div className="wedding-overlay"></div>
              <div className="wedding-copy">
                <h2 className="wedding-title">Weddings</h2>

                <p className="wedding-sub">
                  Your big day, captured beautifully. Full photography and videography coverage by
                  a two-man camera crew — so not a single moment goes unframed.
                </p>
                <button
                  type="button"
                  className="btn btn-gold"
                  aria-haspopup="dialog"
                  onClick={() => packagesRef.current?.showModal()}
                >
                  Book now
                </button>
              </div>
            </div>

            <dialog
              ref={packagesRef}
              className="wedding-packages-dialog"
              aria-label="Wedding packages and prices"
              onClick={(e) => {
                if (e.target === e.currentTarget) e.currentTarget.close();
              }}
            >
              <div className="wp-inner">
              <button
                type="button"
                className="wp-close"
                aria-label="Close wedding packages"
                onClick={() => packagesRef.current?.close()}
              >
                ×
              </button>
              <span className="kicker">White Wedding — Photography &amp; Videography</span>
              <div className="wp-grid">
                <div className="wp-card">
                  <span className="wp-tag">Package 1</span>
                  <div className="wp-price display">R15 000</div>
                  <ul className="wp-list">
                    <li>2 cameras</li>
                    <li>6 hours of coverage</li>
                    <li>1 lighting setup</li>
                    <li>Photo &amp; video highlights</li>
                  </ul>
                  <button className="btn btn-primary" onClick={() => {
                    packagesRef.current?.close();
                    openQuote([WEDDING_PACKAGE_1]);
                  }}>
                    Book this package
                  </button>
                </div>
                <div className="wp-card featured">
                  <span className="wp-tag">Package 2 — Most booked</span>
                  <div className="wp-price display">R22 000</div>
                  <ul className="wp-list">
                    <li>3 cameras</li>
                    <li>Drone coverage included</li>
                    <li>2 lighting setups</li>
                    <li>Full-day photo &amp; video</li>
                  </ul>
                  <button className="btn btn-primary" onClick={() => {
                    packagesRef.current?.close();
                    openQuote([WEDDING_PACKAGE_2]);
                  }}>
                    Book this package
                  </button>
                </div>
              </div>
              <p className="wp-note">
                Please note: transport to and from your venue is not included in the package price
                and is quoted separately based on your venue's location.
              </p>
              </div>
            </dialog>
          </div>
        </section>

        <HeroCarousel />

        <section className="reviews" id="reviews" aria-labelledby="reviews-title">
          <div className="wrap">
            <div className="section-head reveal">
              <div>
                <span className="kicker">Client reviews</span>
                <h2 id="reviews-title" className="section-title display">What our clients say</h2>
              </div>
              <p className="section-note">Real reviews from our Google Business page.</p>
            </div>

            <ReviewsSlider />

            <div className="reviews-cta reveal">
              <p>
                <b>See what everyone is saying.</b> Read every review — and add your own — on our Google
                Business page.
              </p>
              <a
                className="intro-button intro-button-gold"
                href={GOOGLE_REVIEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Read our Google reviews <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>

        <section className="faq" id="faq">
          <div className="wrap">
            <div className="section-head reveal">
              <div>
                <span className="kicker">FAQ</span>
                <h2 className="section-title display">Frequently Asked Questions</h2>
              </div>
              <p className="section-note">Find the answers to all your questions below.</p>
            </div>

            <FaqList />
          </div>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: FAQS.map(({ q, a }) => ({
                  "@type": "Question",
                  name: q,
                  acceptedAnswer: { "@type": "Answer", text: a },
                })),
              }).replace(/</g, "\\u003c"),
            }}
          />
        </section>

        <section className="booking" id="booking">
          <div className="wrap">
            <div className="section-head reveal" style={{ marginBottom: "36px" }}>
              <div>
                <span className="kicker">03 — Booking</span>
                <h2 className="section-title display" style={{ color: "var(--paper)" }}>
                  Lock it in.
                </h2>
              </div>
              <p className="section-note" style={{ color: "var(--muted-light)" }}>
                A deposit secures your date or design slot — full details below.
              </p>
            </div>

            <div className="booking-grid reveal">
              <div className="ticket">
                <h3>Bank Details</h3>
                <dl>
                  <dt>Account name</dt>
                  <dd>BeyondStars</dd>
                  <dt>Bank</dt>
                  <dd>Capitec Bank</dd>
                  <dt>Account number</dt>
                  <dd>**** **** **</dd>
                </dl>
              </div>
              <div className="notice">
                <div>
                  <h3 className="display">Deposit required</h3>
                  <p style={{ marginTop: "12px" }}>
                    Please note: a deposit is mandatory to begin any booking. No high-quality
                    vectors, images, designs or videos are delivered until full payment has been
                    received.
                  </p>
                </div>
                <button className="btn btn-primary" onClick={() => openQuote()}>
                  Get a quotation
                </button>
              </div>
            </div>

            <div className="contact-cards reveal">
              <a className="contact-card" href={`tel:${PHONE_TEL}`}>
                <span className="cc-label">Call</span>
                <span className="cc-value">{PHONE}</span>
              </a>
              <a className="contact-card" href={WA_LINK} target="_blank" rel="noopener noreferrer">
                <span className="cc-label">WhatsApp</span>
                <span className="cc-value cc-whatsapp">
                  <img src={WHATSAPP_ICON_URL} alt="WhatsApp" />
                  {PHONE}
                </span>
              </a>
              <a className="contact-card" href={`mailto:${EMAIL}`}>
                <span className="cc-label">Email</span>
                <span className="cc-value">{EMAIL}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap foot-row">
          <a href="#top" className="brand">
            <Wordmark />
          </a>
          <span>
            <a href={`tel:${PHONE_TEL}`} style={{ color: "inherit" }}>
              {PHONE}
            </a>
            {" · "}
            <a href={`mailto:${EMAIL}`} style={{ color: "inherit" }}>
              {EMAIL}
            </a>
          </span>
          <SocialLinks />
          <span>© 2026 BeyondStars Studios. Prices in ZAR, valid for the 2026 season.</span>
        </div>
      </footer>

      <FloatingWhatsApp />

      <WeddingSpecialPromotion />
      {quoteOpen && <QuoteModal onClose={() => setQuoteOpen(false)} preselect={quotePreselect} />}
    </>
  );
}
