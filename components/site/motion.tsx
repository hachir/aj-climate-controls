"use client";

import { useEffect } from "react";

// Reveals [data-reveal] blocks as they scroll into view. Nothing is hidden
// until this runs, so the page still reads fine without JavaScript, and
// anything already on screen at load is left alone to avoid a flash.
export function Motion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-motion-root]");
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const fold = window.innerHeight * 0.9;
    for (const element of targets) {
      if (element.getBoundingClientRect().top < fold) element.dataset.visible = "true";
    }
    root.dataset.motion = "on";

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.visible = "true";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    for (const element of targets) {
      if (element.dataset.visible !== "true") observer.observe(element);
    }
    // Cards tilt toward the pointer on devices with a mouse.
    const cleanups: Array<() => void> = [];
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      for (const card of Array.from(root.querySelectorAll<HTMLElement>("[data-tilt]"))) {
        const move = (event: PointerEvent) => {
          const box = card.getBoundingClientRect();
          const x = (event.clientX - box.left) / box.width - 0.5;
          const y = (event.clientY - box.top) / box.height - 0.5;
          card.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
          card.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
        };
        const leave = () => {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        };
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
        });
      }
    }

    return () => {
      observer.disconnect();
      for (const cleanup of cleanups) cleanup();
    };
  }, []);

  return null;
}
