"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { AE, AZ, BH, CN, ID, IN, KZ, QA, SA } from "country-flag-icons/react/3x2";

/**
 * Pieces shared by the client portal and the Staff Portal: the light / dark switch (kept
 * per device), country flags, a logo or its monogram, and a host for pop-up panels that
 * sits outside any animated container (so fixed panels always cover the screen).
 */

/* ── light and dark ───────────────────────────────────────────────────────────── */

export type PortalTheme = "dark" | "light";
/* light is the default; a new key, so a dark choice made before light became the default is set aside */
const THEME_KEY = "ventrion.portal.theme.v2";

export function usePortalTheme(): [PortalTheme, () => void] {
  const [theme, setTheme] = useState<PortalTheme>("light");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") setTheme(saved);
    } catch {
      /* storage blocked: light it is */
    }
  }, []);
  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        /* the choice lasts for this visit */
      }
      return next;
    });
  }, []);
  return [theme, toggle];
}

export const themeClass = (theme: PortalTheme) => (theme === "light" ? "portal-light" : "portal-dark");

export function ThemeToggle({ theme, onToggle, className = "" }: { theme: PortalTheme; onToggle: () => void; className?: string }) {
  const light = theme === "light";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={light}
      aria-label={light ? "Light mode on. Switch to dark mode" : "Dark mode on. Switch to light mode"}
      onClick={onToggle}
      className={`relative inline-flex h-8 w-[3.6rem] shrink-0 items-center rounded-full border border-pfg/20 bg-pfg/5 transition-colors hover:border-pfg/40 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-[3px] top-[3px] h-6 w-6 rounded-full bg-pfg shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${light ? "translate-x-[1.55rem]" : "translate-x-0"}`}
      />
      <Moon aria-hidden="true" className={`relative ml-[7px] h-3.5 w-3.5 transition-colors ${light ? "text-pfg/45" : "text-pbg"}`} strokeWidth={2} />
      <Sun aria-hidden="true" className={`relative ml-auto mr-[7px] h-3.5 w-3.5 transition-colors ${light ? "text-pbg" : "text-pfg/45"}`} strokeWidth={2} />
    </button>
  );
}

/* ── flags ───────────────────────────────────────────────────────────────────── */

const FLAGS = { AE, AZ, BH, CN, ID, IN, KZ, QA, SA } as const;
const NAMES: Record<string, string> = {
  AE: "United Arab Emirates",
  AZ: "Azerbaijan",
  BH: "Bahrain",
  CN: "China",
  ID: "Indonesia",
  IN: "India",
  KZ: "Kazakhstan",
  QA: "Qatar",
  SA: "Saudi Arabia",
};

export function countryName(code?: string) {
  if (!code) return "";
  if (NAMES[code]) return NAMES[code];
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function Flag({ code, className = "" }: { code?: string; className?: string }) {
  const Svg = code ? FLAGS[code as keyof typeof FLAGS] : undefined;
  if (!Svg) return null;
  return <Svg aria-hidden="true" className={`inline-block h-[0.95em] w-auto rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.12)] ${className}`} />;
}

/** A flag and the country's name ("India"), with the city before it when given. */
export function Place({ code, city, className = "" }: { code?: string; city?: string; className?: string }) {
  if (!code) return null;
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Flag code={code} />
      <span>{city ? `${city}, ${countryName(code)}` : countryName(code)}</span>
    </span>
  );
}

/* ── a logo, or its monogram ──────────────────────────────────────────────────── */

function initials(name: string) {
  const words = name.replace(/\(.*?\)/g, "").trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0]?.[0] ?? "·").toUpperCase();
}

/**
 * A logo in its circle; one that is missing or will not load shows the monogram instead, never a blank
 * (checked on error, and once mounted, for a page drawn on the server). `bare` shows the logo as it
 * is, with no white ground or ring (inside a client's seal).
 */
export function OrgMark({ name, logo, logoBg, size = 44, bare = false, className = "" }: { name: string; logo?: string; logoBg?: string; size?: number; bare?: boolean; className?: string }) {
  const [broken, setBroken] = useState<string | null>(null);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = img.current;
    if (logo && el && el.complete && el.naturalWidth === 0) setBroken(logo);
  }, [logo]);
  if (logo && broken !== logo) {
    const src = logo.trimStart().startsWith("<") ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(logo)}` : logo;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        ref={img}
        src={src}
        alt={`${name} logo`}
        width={size}
        height={size}
        onError={() => setBroken(logo)}
        className={`shrink-0 rounded-full object-contain ${bare ? "" : "ring-1 ring-pfg/15"} ${className}`}
        style={{ width: size, height: size, backgroundColor: logoBg ?? (bare ? "transparent" : "#ffffff"), padding: bare ? 0 : 2 }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      title="Logo to follow"
      className={`relative flex shrink-0 items-center justify-center rounded-full border border-pfg/20 bg-pfg/[0.06] font-sans font-semibold text-pfg/75 ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      <span className="absolute inset-[3px] rounded-full border border-dashed border-pfg/15" />
      {initials(name)}
    </span>
  );
}

/* ── pop-up panels ───────────────────────────────────────────────────────────── */

type Overlay = { open: (node: ReactNode) => void; close: () => void };
const OverlayContext = createContext<Overlay | null>(null);

export function OverlayHost({ children }: { children: ReactNode }) {
  const [node, setNode] = useState<ReactNode>(null);
  const value = useMemo<Overlay>(() => ({ open: (n) => setNode(n), close: () => setNode(null) }), []);
  return (
    <OverlayContext.Provider value={value}>
      {children}
      {node}
    </OverlayContext.Provider>
  );
}

export function useOverlay() {
  const value = useContext(OverlayContext);
  if (!value) throw new Error("useOverlay must be used inside <OverlayHost>");
  return value;
}

/** Closes a panel on Escape, before anything behind it hears the key. */
export function useEscape(onEscape: () => void) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onEscape();
    };
    document.addEventListener("keydown", handler, true);
    return () => document.removeEventListener("keydown", handler, true);
  }, [onEscape]);
}

/** A panel over everything: a sheet from the bottom on phones, centred above. */
export function Sheet({ label, onClose, children, wide = false }: { label: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEscape(onClose);
  return (
    <div
      className="fixed inset-0 z-[98] flex items-end justify-center bg-black/55 backdrop-blur-[3px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      data-lenis-prevent
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`portal-sheet relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain bg-pbg text-pfg shadow-[0_30px_90px_-20px_rgba(0,0,0,0.6)] ring-1 ring-pfg/15 max-sm:rounded-t-[20px] ${wide ? "sm:max-w-[48rem]" : "sm:max-w-[30rem]"}`}
      >
        {children}
      </div>
    </div>
  );
}

/* ── dates ───────────────────────────────────────────────────────────────────── */

/** "2026-12-02" → "2 Dec 2026" (left as it is if it is not a date). */
export function formatDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}/.test(value)) return value ?? "";
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function daysSince(value?: string) {
  const t = value ? Date.parse(value) : NaN;
  return Number.isFinite(t) ? Math.max(0, Math.floor((Date.now() - t) / 86_400_000)) : null;
}
