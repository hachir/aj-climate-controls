"use client";

import { useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronDown, ChevronLeft, ChevronRight, Expand, Pause, Play } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { categories, autoplayDirection } from "@/lib/gallery";
import styles from "./equipment-gallery.module.css";

function Banner({ category, position }: { category: typeof categories[number]; position: number }) {
  const { title, color, images } = category;
  const multiple = images.length > 1;
  const [viewport, api] = useEmblaCarousel({ loop: multiple, watchDrag: multiple,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } });
  const section = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(true);
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const [file, caption] = images[index];

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(motion.matches);
    update();
    motion.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.35), { threshold: 0.35 });
    observer.observe(section.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!api) return;
    const sync = () => setIndex(api.selectedScrollSnap());
    const stop = () => setPaused(true);
    api.on("select", sync).on("pointerDown", stop);
    return () => { api.off("select", sync).off("pointerDown", stop); };
  }, [api]);

  useEffect(() => {
    if (!api || !multiple || paused || !visible || hover || open) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      if (autoplayDirection(position) === "previous") api.scrollPrev();
      else api.scrollNext();
    }, 5200 + position * 270);
    return () => clearInterval(timer);
  }, [api, multiple, paused, visible, hover, open, position]);

  function move(step: number) {
    setPaused(true);
    if (step > 0) api?.scrollNext();
    else api?.scrollPrev();
  }

  return (
    <section ref={section} aria-label={title} className={styles.banner} style={{ backgroundColor: color }}
      onPointerEnter={e => setHover(e.pointerType === "mouse")} onPointerLeave={() => setHover(false)}
      onFocus={e => { if (e.target.matches(":focus-visible")) setPaused(true); }}
      onKeyDown={e => {
        if (multiple && !open && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className={styles.copy}>
        <h2>{title}</h2>
        <p aria-live={paused ? "polite" : "off"}>{caption}</p>
        <div className={styles.controls}>
          {multiple && <>
            <button type="button" aria-label={"Previous " + title + " photo"} onClick={() => move(-1)}><ChevronLeft /></button>
            <span>{index + 1} / {images.length}</span>
            <button type="button" aria-label={"Next " + title + " photo"} onClick={() => move(1)}><ChevronRight /></button>
            <button type="button" aria-label={(paused ? "Play " : "Pause ") + title} onClick={() => setPaused(!paused)}>
              {paused ? <Play /> : <Pause />}
            </button>
          </>}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button type="button" aria-label={"Enlarge " + caption} onClick={() => setPaused(true)}><Expand /></button>
            </DialogTrigger>
            <DialogContent aria-describedby={undefined} className="w-[95vw] max-w-5xl! p-4">
              <DialogTitle className="pr-9">{caption}</DialogTitle>
              <div className="max-h-[75dvh] overflow-auto bg-white">
                <img src={"/gallery/" + file + ".webp"} alt={caption} className={file === "wiring" ? "mx-auto w-[660px] max-w-none" : "mx-auto max-h-[75dvh] object-contain"} />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <div ref={viewport} className={styles.viewport}>
        <div className={styles.track}>
          {images.map(([name, description, fill], i) => (
            <button key={name} type="button" tabIndex={-1} aria-hidden={i !== index}
              aria-label={"View " + description} onClick={() => { setPaused(true); setOpen(true); }}>
              <img src={"/gallery/" + name + ".webp"} alt={description} draggable={false}
                loading={position === 0 && i === 0 ? "eager" : "lazy"} className={fill ? styles.fill : undefined} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function EquipmentGallery() {
  const [filter, setFilter] = useState("");
  return (
    <section aria-label="HVAC gallery" className={styles.gallery}>
      <header>
        <h1>HVAC Gallery</h1>
        <label>
          <select aria-label="Gallery category" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All categories</option>
            {categories.map(({title}) => <option key={title}>{title}</option>)}
          </select>
          <ChevronDown aria-hidden />
        </label>
      </header>
      {categories.map((category, position) => (!filter || category.title === filter) &&
        <Banner key={category.title} category={category} position={position} />)}
    </section>
  );
}
