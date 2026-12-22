"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import styles from "./site.module.css";

// One photo per trade, in company priority order.
const slides = [
  { file: "plumbing-check", caption: "Plumbing", alt: "Technician checking valves and piping in a mechanical room" },
  { file: "plumbing-service", caption: "Plumbing service", alt: "Technician servicing valves and piping with a wrench" },
  { file: "duct-install", caption: "Ductwork", alt: "Installer measuring new sheet metal ductwork in a commercial building" },
  { file: "prolon", caption: "Controls", alt: "Building automation controllers wired on a control panel backplate" },
  { file: "lennox", caption: "Rooftop units", alt: "Packaged rooftop unit on a commercial roof" },
  { file: "chiller", caption: "Chillers", alt: "Air-cooled chiller installed outdoors" },
];

const INTERVAL_MS = 5000;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  // Hover or keyboard focus holds the current photo for a moment.
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  // The visitor's own play/pause choice. Until they pick, photos rotate unless
  // the system asks for reduced motion.
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const playing = choice ? choice === "play" : !reducedMotion;
  const rotating = playing && !paused;

  const go = useCallback((next: number) => {
    setIndex((next + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => {
      if (document.visibilityState === "visible") setIndex((value) => (value + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [index, rotating]);

  return (
    <figure
      className={styles.heroPanel}
      aria-roledescription="carousel"
      aria-label="Our work"
      data-paused={!rotating}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(index - 1);
        if (event.key === "ArrowRight") go(index + 1);
      }}
    >
      <div className={styles.slider}>
        {/* First in tab order so keyboard and touch users can stop the rotation. */}
        <button
          type="button"
          className={styles.slideToggle}
          data-slideshow-toggle
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
          onClick={() => {
            setChoice(playing ? "pause" : "play");
            // Start right away, even while the pointer or focus is on the photos.
            if (!playing) setPaused(false);
          }}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>

        <div className={styles.slideTrack} style={{ transform: `translateX(-${index * 100}%)` }}>
          {slides.map((slide, position) => (
            <div
              key={slide.file}
              className={styles.slide}
              role="group"
              aria-roledescription="slide"
              aria-label={`${position + 1} of ${slides.length}: ${slide.caption}`}
              aria-hidden={position !== index}
              data-active={position === index}
            >
              <img
                src={`/gallery/${slide.file}.webp`}
                alt={slide.alt}
                width="1200"
                height="750"
                decoding="async"
                fetchPriority={position === 0 ? "high" : "low"}
              />
            </div>
          ))}
        </div>

        <p className={styles.slideCaption} aria-live={rotating ? "off" : "polite"}>
          <span>{String(index + 1).padStart(2, "0")}</span> {slides[index].caption}
        </p>

        <button type="button" className={`${styles.slideArrow} ${styles.slidePrev}`} onClick={() => go(index - 1)} aria-label="Previous photo">
          <ChevronLeft aria-hidden="true" />
        </button>
        <button type="button" className={`${styles.slideArrow} ${styles.slideNext}`} onClick={() => go(index + 1)} aria-label="Next photo">
          <ChevronRight aria-hidden="true" />
        </button>
      </div>

      <div className={styles.slideDots} role="group" aria-label="Choose photo">
        {slides.map((slide, position) => (
          <button
            key={slide.file}
            type="button"
            aria-label={`Show photo ${position + 1}: ${slide.caption}`}
            aria-current={position === index}
            onClick={() => go(position)}
          >
            {position === index && <span key={index} style={{ animationDuration: `${INTERVAL_MS}ms` }} />}
          </button>
        ))}
      </div>
    </figure>
  );
}
