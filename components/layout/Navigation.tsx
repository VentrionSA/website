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

  // The bar is always in view, on every section; it only condenses once the page scrolls.
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 32));

  useEffect(() => {
    document.documentElement.dataset.menu = open ? "open" : "closed";
  }, [open]);

  const solid = scrolled && !open;
  // Transitions for the lock-up as it settles from the large hero size into the compact bar.
  const morph = "transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[60] border-b transition-[background-color,border-color,backdrop-filter] duration-700 ${
          solid ? "border-line bg-ink/95 backdrop-blur-xl" : "border-transparent bg-transparent"
        } ${isHome && !scrolled && !open ? "nav-on-photo" : ""}`}
      >
        <div
          className={`shell flex items-center justify-between ${morph} ${
            solid ? "h-[68px]" : "h-[clamp(84px,7.5vw,128px)]"
          }`}
        >
          <a href="/#top" className="relative z-10 -m-2 p-2" aria-label="Ventrion — back to top">
            <LogoLockup
              className={`${morph} ${solid ? "gap-3" : "gap-3 lg:gap-[1.14vw]"}`}
              markClassName={`w-auto ${morph} ${solid ? "h-[30px]" : "h-[38px] lg:h-[clamp(44px,4.2vw,72px)]"}`}
              wordClassName={`h-auto ${morph} ${solid ? "w-[104px]" : "w-[118px] lg:w-[clamp(132px,12.3vw,212px)]"}`}
            />
          </a>

          <nav aria-label="Primary" className={`hidden lg:-mr-[0.9vw] lg:block ${morph} ${solid ? "" : "-translate-y-[0.8vw]"}`}>
            <ul className="flex items-center gap-[clamp(1.4rem,2.3vw,3rem)]">
              {NAV_LINKS.map((link) => {
                const id = link.href.replace("/#", "");
                const isActive = active === id;
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      aria-current={isActive ? "true" : undefined}
                      className={`link-draw font-text text-[clamp(15px,1.12vw,20px)] tracking-[0.025em] text-ivory transition-opacity duration-500 ${
                        isActive ? "" : "opacity-90 hover:opacity-100"
                      }`}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
              <li className="flex items-center gap-[clamp(1.4rem,2.3vw,3rem)]">
                <span aria-hidden="true" className="h-5 w-px bg-mark/30" />
                <PortalTrigger className="link-draw flex items-center gap-2 font-text text-[clamp(14px,1.02vw,18px)] tracking-[0.025em] text-ivory opacity-90 transition-opacity duration-500 hover:opacity-100">
                  <KeyRound className="h-[0.95em] w-[0.95em]" strokeWidth={1.5} aria-hidden="true" />
                  Client portal
                </PortalTrigger>
              </li>
            </ul>
          </nav>

          <div className="relative z-10 flex items-center gap-1 lg:hidden">
            <PortalTrigger
              label="Client portal"
              className="flex h-11 w-11 items-center justify-center text-ivory transition-opacity hover:opacity-80"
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
                  className={`absolute left-0 h-px w-full bg-ivory transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    open ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 h-px bg-ivory transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
