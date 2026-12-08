"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { usePathname } from "next/navigation";
import { KeyRound } from "lucide-react";
import { LogoLockup } from "@/components/brand/Logo";
import { PortalTrigger } from "@/components/portal/ClientPortal";
import { NAV_LINKS } from "@/lib/content";
import { useActiveSection } from "@/lib/useActiveSection";
import { MobileMenu } from "./MobileMenu";

const SECTION_IDS = NAV_LINKS.map((l) => l.href.replace("/#", ""));

// the bar's own middle line, where it looks to see what it is passing over (60px on phones, 56-64px from 1024px)
const BAR_MID = 30;

export function Navigation() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // when the phone menu closes (Escape, the toggle or a link), focus returns to the toggle,
  // unless a link has already moved it into the page
  useEffect(() => {
    if (wasOpen.current && !open) {
      const active = document.activeElement;
      if (!active || active === document.body || active.closest("[data-mobile-menu]")) toggleRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open]);
  const active = useActiveSection(SECTION_IDS, isHome);

  // What the glass is standing over. The photographs and the two coloured bands are marked `data-nav-dark`
  // in the page; a one-pixel band across the bar's own middle watches for them, so the glass can smoke over
  // and its lettering turn ivory there, and go back to the frosted page colour over the ivory.
  const [onDark, setOnDark] = useState(false);
  useEffect(() => {
    const marks = document.querySelectorAll("[data-nav-dark]");
    if (!marks.length) {
      setOnDark(false);
      return;
    }
    const seen = new Set<Element>();
    let io: IntersectionObserver | null = null;
    const watch = () => {
      io?.disconnect();
      seen.clear();
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) seen.add(e.target);
            else seen.delete(e.target);
          }
          setOnDark(seen.size > 0);
        },
        { rootMargin: `-${BAR_MID}px 0px -${Math.max(0, window.innerHeight - BAR_MID - 1)}px 0px`, threshold: 0 },
      );
      marks.forEach((m) => io?.observe(m));
    };
    watch();
    window.addEventListener("resize", watch);
    return () => {
      window.removeEventListener("resize", watch);
      io?.disconnect();
    };
  }, [pathname]);

  // The bar is always in view, on every section; it only condenses once the page scrolls.
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 32));

  useEffect(() => {
    document.documentElement.dataset.menu = open ? "open" : "closed";
  }, [open]);

  const solid = scrolled && !open;
  // A standard bar. Phones: 52px throughout, the lock-up never shrinks, and once the page scrolls the
  // wordmark fades away, leaving the star; it comes back only at the top of the page again. From 1024px:
  // 64px over the hero, 56px once scrolled, the lock-up a size smaller. The wordmark is given both width
  // and height (748:94): Safari sizes a small auto-height SVG a fraction short and trimmed the foot of the "O".
  const morph = "transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";

  return (
    <>
      <header
        className={`liquid-glass fixed inset-x-0 top-0 z-[60] transition-[background-color,background-image,box-shadow,backdrop-filter] duration-700 ${
          solid ? "liquid-glass-light" : "liquid-glass-clear"
        } ${onDark ? "nav-on-dark" : ""} ${isHome && !scrolled && !open ? "nav-on-photo" : ""}`}
      >
        <div
          className={`shell flex items-center justify-between ${morph} ${
            solid ? "h-[52px] lg:h-[56px]" : "h-[52px] lg:h-[64px]"
          }`}
        >
          {/* a flex box, not an inline link, so no line-height gap sits under the lock-up and it centres in the bar */}
          <a href="/#top" className="relative z-10 -m-2 flex items-center p-2 lg:pl-[calc(0.5rem+0.72vw)]" aria-label="Ventrion — back to top">
            <LogoLockup
              className={`gap-2.5 ${morph} lg:gap-3`}
              markClassName={`h-[28px] w-auto overflow-visible ${morph} ${solid ? "lg:h-[26px]" : "lg:h-[30px]"}`}
              wordClassName={`h-[14.07px] w-[112px] overflow-visible ${morph} lg:opacity-100 ${solid ? "max-lg:opacity-0 lg:h-[12.06px] lg:w-[96px]" : "lg:h-[13.57px] lg:w-[108px]"}`}
            />
          </a>

          {/* the menu in small tracked capitals, the family of the section labels ("OUR INDUSTRIES") and of the wordmark beside it */}
          <nav aria-label="Primary" className="hidden lg:-mr-[0.9vw] lg:block">
            {/* lifted 1px: Manrope sets its capitals a touch low in the line, this puts them on the wordmark's centre line */}
            <ul className="relative -top-px flex items-center gap-[clamp(1.4rem,2.3vw,3rem)]">
              {NAV_LINKS.map((link) => {
                const id = link.href.replace("/#", "");
                const isActive = active === id;
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      aria-current={isActive ? "true" : undefined}
                      className={`link-draw font-sans text-[11px] font-medium uppercase leading-none tracking-[0.15em] after:-bottom-[0.6rem] xl:text-[11.5px] xl:tracking-[0.18em] text-ivory transition-[color,opacity] duration-700 ${
                        isActive ? "" : "opacity-90 hover:opacity-100"
                      }`}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
              <li className="flex items-center gap-[clamp(1.4rem,2.3vw,3rem)]">
                <span aria-hidden="true" className="h-4 w-px bg-mark/30 transition-colors duration-700" />
                <PortalTrigger className="link-draw flex items-center gap-2 font-sans text-[11px] font-medium uppercase leading-none tracking-[0.15em] after:-bottom-[0.6rem] xl:text-[11.5px] xl:tracking-[0.18em] text-ivory opacity-90 transition-[color,opacity] duration-700 hover:opacity-100">
                  <KeyRound className="h-[1.15em] w-[1.15em]" strokeWidth={1.6} aria-hidden="true" />
                  Client portal
                </PortalTrigger>
              </li>
            </ul>
          </nav>

          <div className="relative z-10 flex items-center gap-1 lg:hidden">
            <PortalTrigger
              label="Client portal"
              className="flex h-11 w-11 items-center justify-center text-ivory transition-[color,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-80"
            >
              <KeyRound className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
            </PortalTrigger>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative -mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
            >
              <span className="relative block h-3 w-7">
                <span
                  className={`absolute left-0 h-px w-full bg-ivory transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    open ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 h-px bg-ivory transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    open ? "top-1/2 w-full -rotate-45" : "top-full w-2/3"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}
