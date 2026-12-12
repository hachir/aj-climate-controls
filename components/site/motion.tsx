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
    return () => observer.disconnect();
  }, []);

  return null;
}
