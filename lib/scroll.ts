"use client";

import type Lenis from "lenis";

/**
 * Tiny module-level handle on the Lenis instance so any component can request
 * a smooth scroll (or pause scrolling) without prop-drilling or context.
 */
let lenisInstance: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenisInstance = instance;
}

export function getLenis() {
  return lenisInstance;
}

export function stopScroll() {
  lenisInstance?.stop();
  document.documentElement.style.overflow = "hidden";
}

export function startScroll() {
  document.documentElement.style.overflow = "";
  lenisInstance?.start();
}

/** An element's distance from the top of the page, ignoring transforms (a label still
 *  sliding in with its reveal animation measures where it will come to rest). */
function pageTop(el: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
  return top;
}

/** Smoothly scrolls to an element id (with or without "#"), then moves focus there. */
export function scrollToId(id: string, { updateHash = true } = {}) {
  const cleanId = id.replace(/^.*#/, "");
  const target = cleanId === "top" ? document.body : document.getElementById(cleanId);
  if (!target) return false;

  const focusTarget = () => {
    if (target instanceof HTMLElement && target !== document.body) {
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  };

  // Land on the section's number label (01, 02…) with its rules, just clear of the fixed
  // header, rather than on the section's top edge.
  const label = target instanceof HTMLElement ? target.querySelector<HTMLElement>("[data-section-label]") : null;
  const header = document.querySelector("header")?.getBoundingClientRect().height ?? 68;
  const top =
    cleanId === "top"
      ? 0
      : pageTop(label ?? target) - (label ? Math.min(header, 72) + 28 : 0);

  if (lenisInstance) {
    lenisInstance.scrollTo(top, {
      duration: 1.6,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      onComplete: focusTarget,
    });
  } else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    window.setTimeout(focusTarget, reduce ? 0 : 700);
  }

  if (updateHash) {
    const url = cleanId === "top" ? window.location.pathname : `#${cleanId}`;
    window.history.replaceState(null, "", url);
  }
  return true;
}
