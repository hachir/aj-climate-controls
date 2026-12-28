"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { categories } from "@/lib/gallery";
import styles from "./site.module.css";

type Item = { file: string; caption: string; photo: boolean; category: string };

const allItems: Item[] = categories.flatMap((category) =>
  category.images.map(([file, caption, fill]) => ({
    file,
    caption,
    photo: Boolean(fill),
    category: category.title,
  })),
);

const ALL = "All equipment";
const FIRST_PAGE = 12;

export function EquipmentGrid() {
  const [filter, setFilter] = useState(ALL);
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  // Set when "Show all" is pressed: that button disappears, so focus moves to the
  // first newly shown photo instead of falling back to the page and skipping them.
  const focusFirstNew = useRef(false);

  const items = useMemo(
    () => (filter === ALL ? allItems : allItems.filter((item) => item.category === filter)),
    [filter],
  );
  const visible = filter === ALL && !expanded ? items.slice(0, FIRST_PAGE) : items;
  const current = active === null ? null : items[active];

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (current && !element.open) element.showModal();
    if (!current && element.open) element.close();
  }, [current]);

  useEffect(() => {
    if (!expanded || !focusFirstNew.current) return;
    focusFirstNew.current = false;
    grid.current?.querySelectorAll<HTMLButtonElement>("li > button")[FIRST_PAGE]?.focus();
  }, [expanded]);

  const step = (direction: number) =>
    setActive((index) => (index === null ? null : (index + direction + items.length) % items.length));

  return (
    <>
      <div className={styles.filters} role="group" aria-label="Filter equipment">
        {[ALL, ...categories.map((category) => category.title)].map((title) => (
          <button
            key={title}
            type="button"
            aria-pressed={filter === title}
            onClick={() => {
              setFilter(title);
              setExpanded(false);
            }}
          >
            {title}
          </button>
        ))}
      </div>

      <p role="status" aria-live="polite" aria-atomic="true">
        Showing {visible.length} of {items.length} photos · {filter}
      </p>
      <ul ref={grid} className={styles.grid}>
        {visible.map((item, index) => (
          <li key={item.file}>
            <button
              type="button"
              className={styles.tile}
              data-photo={item.photo}
              onClick={() => setActive(index)}
              aria-label={`Enlarge: ${item.caption}`}
            >
              <img src={`/gallery/${item.file}.webp`} alt="" loading="lazy" decoding="async" />
            </button>
            <p className={styles.tileCaption}>
              {item.caption}
              <span>{item.category}</span>
            </p>
          </li>
        ))}
      </ul>

      {filter === ALL && !expanded ? (
        <button
          type="button"
          className={styles.buttonGhost}
          onClick={() => {
            focusFirstNew.current = true;
            setExpanded(true);
          }}
        >
          Show all {allItems.length} photos
        </button>
      ) : null}

      <dialog
        ref={dialog}
        className={styles.lightbox}
        aria-label={current?.caption ?? "Equipment photo"}
        aria-describedby="equipment-photo-keyboard-hint"
        onClose={() => setActive(null)}
        onClick={(event) => event.target === dialog.current && setActive(null)}
        onKeyDown={(event) => {
          if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) event.preventDefault();
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "Home") setActive(0);
          if (event.key === "End") setActive(items.length - 1);
        }}
      >
        {current ? (
          <figure>
            <img src={`/gallery/${current.file}.webp`} alt={current.caption} data-photo={current.photo} />
            <figcaption>
              <span>
                {current.caption}
                <small>{current.category}, photo {(active ?? 0) + 1} of {items.length}</small>
                <small id="equipment-photo-keyboard-hint">Arrow keys: previous/next · Home/End: first/last · Escape: close</small>
              </span>
              <span className={styles.lightboxControls}>
                <button type="button" onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft aria-hidden="true" /></button>
                <button type="button" onClick={() => step(1)} aria-label="Next photo"><ChevronRight aria-hidden="true" /></button>
                <button type="button" onClick={() => setActive(null)} aria-label="Close"><X aria-hidden="true" /></button>
              </span>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </>
  );
}
