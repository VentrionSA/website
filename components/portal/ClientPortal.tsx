"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Fingerprint, KeyRound, Loader2, Lock, ShieldCheck, X } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { ContourEchoes, ContourSweep, EmblemOutline, EmblemWindow, FadingPattern } from "@/components/brand/Emblem";
import waterTower from "@/assets/images/backdrops/hero-water-tower.jpg";
import { fingerprintClientId, normalizeClientId, CLIENT_ID_MAX, CLIENT_ID_MIN, type ClientRecord, type PortalResponse } from "@/lib/client-portal";
import { getMailtoHref, getCallAction, siteConfig } from "@/lib/site";
import { startScroll, stopScroll } from "@/lib/scroll";
import { Dashboard } from "./Dashboard";
import { Welcome } from "./Welcome";
import { OverlayHost, ThemeToggle, themeClass, usePortalTheme } from "./ui";

/*
 * The client portal: "Track your investment".
 *
 * Every security marker shown here is real: the HTTPS check, the SHA-256 fingerprint
 * computed on the visitor's device (the ID itself is never sent), and the server-side
 * verification against Ventrion's private registry (see lib/client-portal.ts and
 * app/api/portal/route.ts). Nothing is shown as verified unless the server has a record.
 *
 * There is no time-out: once verified, the session lasts until the client ends it or
 * closes the tab (only the fingerprint is kept, in this tab's session storage).
 *
 * Its dress comes from the Ventrion emblem (components/brand/Emblem.tsx): the sign-in opens on a
 * window onto the Khobar water tower, cut in the emblem's shape, over a fading emblem pattern;
 * a restoring session draws the emblem in and out; the dashboard closes on a green band where
 * the emblem's contours sweep and echo, with the way to end the session.
 */

const MINT = "#8cc5a8";
const SESSION_KEY = "ventrion.portal.session";

type Session = { fingerprint: string; record: ClientRecord; firstVisit: boolean; welcomeShown?: boolean };

type PortalContextValue = { open: () => void; close: () => void; isOpen: boolean };
const PortalContext = createContext<PortalContextValue | null>(null);

export function useClientPortal() {
  const value = useContext(PortalContext);
  if (!value) throw new Error("useClientPortal must be used inside <ClientPortalProvider>");
  return value;
}

export function ClientPortalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);

  const open = useCallback(() => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);

  // Deep link: /#track opens the portal (handy for links sent to clients).
  useEffect(() => {
    const check = () => {
      if (window.location.hash !== "#track") return;
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setIsOpen(true);
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  useEffect(() => {
    if (isOpen) wasOpen.current = true;
    else if (wasOpen.current) {
      wasOpen.current = false;
      returnFocus.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  const value = useMemo(() => ({ open, close, isOpen }), [open, close, isOpen]);

  return (
    <PortalContext.Provider value={value}>
      {children}
      <AnimatePresence>{isOpen ? <PortalDialog key="client-portal" onClose={close} session={session} setSession={setSession} /> : null}</AnimatePresence>
    </PortalContext.Provider>
  );
}

/** Any button that opens the portal. */
export function PortalTrigger({ className = "", children, label }: { className?: string; children: ReactNode; label?: string }) {
  const { open } = useClientPortal();
  return (
    <button type="button" onClick={open} aria-haspopup="dialog" aria-label={label} className={className}>
      {children}
    </button>
  );
}

/* ── the dialog ─────────────────────────────────────────────────────────────── */

type Phase = "idle" | "verifying" | "restoring" | "unverified" | "limited" | "error";

function randomReference() {
  const hex = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

function formatFingerprint(hex: string) {
  const up = hex.toUpperCase();
  return `${up.slice(0, 4)} ${up.slice(4, 8)} ${up.slice(8, 12)} ${up.slice(12, 16)} ··· ${up.slice(-4)}`;
}

const EASE = [0.22, 1, 0.36, 1] as const;

function StepIcon({ state }: { state: "pending" | "active" | "done" | "failed" }) {
  if (state === "done") return <Check className="h-3.5 w-3.5 text-pmint" strokeWidth={2} aria-hidden="true" />;
  if (state === "failed") return <X className="h-3.5 w-3.5 text-pred" strokeWidth={2} aria-hidden="true" />;
  if (state === "active") return <Loader2 className="h-3.5 w-3.5 animate-spin text-pfg/70" strokeWidth={2} aria-hidden="true" />;
  return <span className="block h-1 w-1 rounded-full bg-pfg/30" aria-hidden="true" />;
}

async function verifyFingerprint(fingerprint: string, resume: boolean): Promise<PortalResponse> {
  const response = await fetch("/api/portal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fingerprint, resume }),
    cache: "no-store",
  });
  return (await response.json()) as PortalResponse;
}

function PortalDialog({ onClose, session, setSession }: { onClose: () => void; session: Session | null; setSession: (s: Session | null) => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [theme, toggleTheme] = usePortalTheme();
  const [reference] = useState(randomReference);
  const [https, setHttps] = useState(false);
  const [hashing, setHashing] = useState(false);
  const [handshake, setHandshake] = useState(0);
  const [value, setValue] = useState("");
  const [fingerprint, setFingerprint] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [retryAfter, setRetryAfter] = useState(0);
  const [hint, setHint] = useState(false);

  // "VNTR" is fixed in front of the field; the visitor types only the rest, with no dashes
  const normalized = normalizeClientId(`VNTR${value}`);
  const busy = phase === "verifying" || phase === "restoring";
  const ready = value.length >= 4 && normalized.length >= CLIENT_ID_MIN && !busy && hashing;
  const call = getCallAction();
  const mail = getMailtoHref();

  // Lock page scroll, Escape to close, keep Tab inside the dialog.
  useEffect(() => {
    stopScroll();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panel.current) return;
      const focusables = Array.from(panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled])")).filter(
        (el) => el.offsetParent !== null,
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      startScroll();
    };
  }, [onClose]);

  // A tab that was signed in and reloaded: carry on where it was.
  useEffect(() => {
    if (session) return;
    let stored: string | null = null;
    try {
      stored = window.sessionStorage.getItem(SESSION_KEY);
    } catch {
      /* no session storage */
    }
    if (!stored) return;
    let cancelled = false;
    setPhase("restoring");
    verifyFingerprint(stored, true)
      .then((data) => {
        if (cancelled) return;
        if (data.status === "verified") setSession({ fingerprint: stored!, record: data.record, firstVisit: false });
        else {
          try {
            window.sessionStorage.removeItem(SESSION_KEY);
          } catch {
            /* nothing stored */
          }
        }
        setPhase("idle");
      })
      .catch(() => !cancelled && setPhase("idle"));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A session opening (or ending) starts from the top: the dashboard's first screen, or the sign-in.
  useEffect(() => {
    panel.current?.scrollTo({ top: 0 });
  }, [session]);

  // Secure-session handshake: real checks, revealed in sequence.
  useEffect(() => {
    setHttps(window.location.protocol === "https:");
    setHashing(typeof crypto !== "undefined" && !!crypto.subtle);
    setHandshake(0);
    const timers = [1, 2].map((n) => window.setTimeout(() => setHandshake(n), 180 + n * 300));
    const focus = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 420);
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(focus);
    };
  }, []);

  // Live fingerprint of what is typed, computed on this device.
  useEffect(() => {
    if (!value) {
      setFingerprint("");
      return;
    }
    let cancelled = false;
    const t = window.setTimeout(async () => {
      try {
        const fp = await fingerprintClientId(normalized);
        if (!cancelled) setFingerprint(fp);
      } catch {
        /* Web Crypto unavailable: the handshake already shows it */
      }
    }, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [normalized, value]);

  const endSession = () => {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* nothing stored */
    }
    setSession(null);
    setValue("");
    setFingerprint("");
    setPhase("idle");
    setStep(0);
  };

  async function verify(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!ready) {
      setHint(true);
      input.current?.focus();
      return;
    }
    setPhase("verifying");
    setStep(1);
    try {
      const fp = await fingerprintClientId(normalized);
      setStep(2);
      const data = await verifyFingerprint(fp, false);
      setStep(3);
      if (data.status === "verified") {
        try {
          window.sessionStorage.setItem(SESSION_KEY, fp);
        } catch {
          /* the session lasts while the portal stays open */
        }
        setSession({ fingerprint: fp, record: data.record, firstVisit: Boolean(data.firstVisit) });
        setPhase("idle");
      } else if (data.status === "limited") {
        setRetryAfter(data.retryAfter);
        setPhase("limited");
      } else if (data.status === "unverified") {
        setPhase("unverified");
      } else {
        setPhase("error");
      }
    } catch {
      setPhase("error");
    }
  }

  const checks = [
    { icon: ShieldCheck, label: "Channel", value: https ? "Encrypted · HTTPS" : "Not encrypted (local preview)", ok: https },
    { icon: Fingerprint, label: "Client ID", value: hashing ? "Hashed on device · SHA-256" : "Hashing unavailable", ok: hashing },
  ];
  const verifySteps = ["Fingerprint sealed on this device", "Encrypted channel to Ventrion", "Registry lookup"];
  const scanning = busy || (!session && handshake < 2);
  const showWelcome = session?.firstVisit && !session.welcomeShown;

  return (
    <motion.div
      className={`fixed inset-0 z-[96] flex items-stretch justify-center bg-[#04110c]/72 backdrop-blur-md tall-screen:items-center tall-screen:p-6 ${themeClass(theme)}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      transition={{ duration: 0.35 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      data-lenis-prevent
    >
      <OverlayHost>
        <motion.div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby="portal-title"
          aria-describedby="portal-desc"
          data-portal-scroll
          className={`relative h-[100dvh] max-h-[100dvh] w-full overflow-y-auto overscroll-contain bg-pbg text-pfg shadow-[0_40px_120px_-24px_rgba(0,0,0,0.65)] ring-1 ring-pfg/10 transition-colors duration-500 tall-screen:h-auto tall-screen:max-h-[calc(100svh-3rem)] ${
            session ? "tall-screen:max-w-[40rem]" : "tall-screen:max-w-[35rem]"
          }`}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18, transition: { duration: 0.25 } }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          {/* signing in: the emblem pattern, fading as it falls */}
          {session ? null : (
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[4.35rem] z-0 h-[19rem] text-pfg/[0.07] [mask-image:radial-gradient(circle_at_50%_4.6rem,transparent_0_3.6rem,#000_5.6rem)]">
              <FadingPattern id="portal-sign-in-pattern" />
            </div>
          )}

          {/* Header */}
          <div className="relative flex items-center justify-between gap-4 px-6 pb-4 pt-5 sm:px-8">
            <div className="flex items-center gap-3">
              <LogoMark className="h-7 w-auto text-pfg" />
              <div className="leading-none">
                <p className="font-text text-[12px] uppercase tracking-[0.3em] text-pfg">Ventrion</p>
                {session ? (
                  <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-pmint">
                    <ShieldCheck className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" /> Verified · secure
                  </p>
                ) : (
                  <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.22em] text-pfg/50">Client portal</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close the client portal"
                className="-mr-2 flex h-9 w-9 items-center justify-center text-pfg/70 transition-colors hover:text-pfg"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Scan line: runs while the session is opening and while verifying */}
          <div aria-hidden="true" className="relative h-px overflow-hidden bg-pfg/10">
            {scanning ? <span className="portal-scan absolute inset-y-0 left-0 w-1/3" style={{ backgroundImage: `linear-gradient(90deg, transparent, ${MINT}, transparent)` }} /> : null}
          </div>

          <div className={`relative px-6 pb-8 sm:px-8 ${session ? "pt-[clamp(1rem,3.2svh,1.75rem)]" : "pt-7"}`}>
            {session ? (
              <>
                <h2 id="portal-title" className="sr-only">
                  Track your investment
                </h2>
                <p id="portal-desc" className="sr-only">
                  Verified, secure session. Your trades, each at its stage.
                </p>
                <div>
                  <Dashboard record={session.record} fingerprint={session.fingerprint} greeting={session.firstVisit ? "Welcome" : "Welcome back"} fill inset="portal" />
                </div>

                {/* the close: the emblem's contours echoing at the centre of a green band, a great contour sweeping
                    behind them and kept clear of the words */}
                <div className="relative isolate -mx-6 -mb-8 mt-12 overflow-hidden bg-[#123b30] px-6 pb-10 pt-12 text-center text-paper sm:-mx-8 sm:px-8">
                  <ContourSweep className="text-[#8fb5a2]/[0.14] [mask-image:radial-gradient(ellipse_62%_30%_at_50%_74%,transparent_35%,#000_82%)]" />
                  <ContourEchoes className="mx-auto w-[clamp(9rem,40vw,13rem)] text-[#d8e6dd]" />
                  <p className="mt-8 font-mono text-[9.5px] uppercase tracking-[0.28em] text-paper/60">Ventrion</p>
                  <p className="mx-auto mt-2 max-w-[22rem] text-balance font-text text-[1.15rem] italic leading-snug text-paper/90">Every trade, held in confidence.</p>
                  <button
                    type="button"
                    onClick={endSession}
                    className="mx-auto mt-7 inline-flex w-full max-w-[22rem] items-center justify-center gap-2 border border-paper/35 bg-[#123b30] px-5 py-3.5 font-text text-[15.5px] text-paper transition-colors hover:border-paper/80 hover:bg-[#174536] focus-visible:outline-paper"
                  >
                    <Lock className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> End session
                  </button>
                </div>
              </>
            ) : (
              <>
                <EmblemWindow image={waterTower} position="50% 46%" sizes="180px" priority className="mx-auto mb-[clamp(0.75rem,2.4svh,1.5rem)] w-[clamp(3.75rem,11svh,8.5rem)] text-pfg/45" />
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-pfg/45">
                  Session <span className="text-pfg/70">{reference}</span>
                </p>
                <h2 id="portal-title" className="mt-3 font-sans text-[2rem] font-semibold leading-[1.05] sm:text-[2.3rem]">
                  Track your <em className="font-text font-normal italic">investment.</em>
                </h2>
                <p id="portal-desc" className="mt-3 max-w-[30rem] text-[14.5px] leading-relaxed text-pfg/70">
                  Every trade, live: stage, counterparty, next move.
                </p>

                {phase === "restoring" ? (
                  <div className="mt-8 flex items-center gap-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-pfg/70" role="status">
                    <EmblemOutline loop ghost strokeWidth={0.45} className="h-9 w-9 shrink-0 text-pfg" />
                    Restoring your session…
                  </div>
                ) : (
                  <>
                    <ul className="mt-6 space-y-2.5 border-y border-pfg/10 py-4 font-mono text-[11px] tracking-[0.04em]" aria-label="Session security">
                      {checks.map((check, i) => {
                        const shown = handshake > i;
                        const Icon = check.icon;
                        return (
                          <li key={check.label} className="flex items-center justify-between gap-4">
                            <span className="flex shrink-0 items-center gap-2.5 whitespace-nowrap uppercase tracking-[0.16em] text-pfg/55">
                              <Icon className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                              {check.label}
                            </span>
                            <span className="flex items-center gap-2 text-right text-pfg/80">
                              {shown ? check.value : <span className="text-pfg/35">establishing…</span>}
                              <StepIcon state={shown ? (check.ok ? "done" : "failed") : "active"} />
                            </span>
                          </li>
                        );
                      })}
                    </ul>

                    <form onSubmit={verify} className="mt-7" noValidate>
                      <label htmlFor="client-id" className="font-mono text-[10px] uppercase tracking-[0.24em] text-pfg/60">
                        Client ID
                      </label>
                      <div className="mt-2 flex items-center gap-3 border border-pfg/20 bg-pfg/[0.04] px-4 transition-colors focus-within:border-pmint/80">
                        <KeyRound className="h-4 w-4 shrink-0 text-pfg/45" strokeWidth={1.5} aria-hidden="true" />
                        <span className="shrink-0 font-mono text-[16px] tracking-[0.16em] text-pfg/60 sm:text-[17px]" aria-hidden="true">
                          VNTR
                        </span>
                        <input
                          ref={input}
                          id="client-id"
                          name="client-id"
                          value={value.match(/.{1,4}/g)?.join("-") ?? ""}
                          onChange={(event) => {
                            setValue(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^VNTR/, "").slice(0, CLIENT_ID_MAX - 4));
                            setHint(false);
                            if (phase !== "idle" && phase !== "verifying") setPhase("idle");
                          }}
                          disabled={busy}
                          inputMode="numeric"
                          autoComplete="off"
                          autoCorrect="off"
                          autoCapitalize="characters"
                          spellCheck={false}
                          placeholder="0000-0000-0000"
                          aria-describedby="client-id-fingerprint client-id-note"
                          className="h-14 w-full min-w-0 bg-transparent font-mono text-[16px] uppercase tracking-[0.16em] text-pfg outline-none placeholder:text-pfg/25 sm:text-[17px]"
                        />
                      </div>
                      <p id="client-id-fingerprint" className="mt-2.5 flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-pfg/45">
                        <Fingerprint className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        <span className="uppercase tracking-[0.2em]">SHA-256</span>
                        <span className="truncate text-pfg/70">{fingerprint ? formatFingerprint(fingerprint) : "awaiting input"}</span>
                      </p>

                      {phase === "verifying" ? (
                        <ul className="mt-5 space-y-2 font-mono text-[11px] tracking-[0.04em]" aria-live="polite">
                          {verifySteps.map((label, i) => (
                            <li key={label} className="flex items-center gap-2.5 text-pfg/75">
                              <StepIcon state={step > i + 1 ? "done" : step === i + 1 ? "active" : "pending"} />
                              {label}
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      <div aria-live="polite">
                        {hint && phase === "idle" ? (
                          <p className="mt-4 border-l-2 border-burgundy bg-burgundy/[0.06] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-pfg/80">
                            {hashing ? "Enter your Client ID, the digits after VNTR, then press Track." : "This browser cannot seal your ID securely. Please try another browser."}
                          </p>
                        ) : null}
                        {phase === "unverified" ? (
                          <div className="mt-5 border border-pred/40 bg-burgundy/10 p-4 text-[13.5px] leading-relaxed">
                            <p className="text-pfg">ID not recognised.</p>
                            <p className="mt-1 text-pfg/65">Check it and retry, or contact Ventrion.</p>
                            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-text text-[14px]">
                              <a href={call.href} className="underline decoration-pfg/30 underline-offset-4 hover:decoration-pfg">
                                {call.label}
                              </a>
                              {mail ? (
                                <a href={mail} className="underline decoration-pfg/30 underline-offset-4 hover:decoration-pfg">
                                  {siteConfig.email}
                                </a>
                              ) : null}
                            </p>
                          </div>
                        ) : phase === "limited" ? (
                          <p className="mt-5 border border-pfg/15 bg-pfg/[0.04] p-4 text-[13.5px] leading-relaxed text-pfg/75">
                            Too many attempts from this network. For your protection, please try again in {Math.max(1, Math.ceil(retryAfter / 60))} minute
                            {Math.ceil(retryAfter / 60) > 1 ? "s" : ""}.
                          </p>
                        ) : phase === "error" ? (
                          <p className="mt-5 border border-pfg/15 bg-pfg/[0.04] p-4 text-[13.5px] leading-relaxed text-pfg/75">
                            The secure service could not be reached. Please check that you are online and try again.
                          </p>
                        ) : null}
                      </div>

                      <button
                        type="submit"
                        disabled={busy}
                        className="mt-6 flex w-full items-center justify-between gap-4 bg-burgundy px-6 py-4 font-text text-[17px] text-paper transition-[background-color,opacity] duration-300 hover:bg-burgundy-deep disabled:cursor-wait"
                      >
                        <span className="flex items-center gap-3">
                          {phase === "verifying" ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" /> : <Lock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
                          {phase === "verifying" ? "Verifying…" : "Track"}
                        </span>
                        <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </form>

                    <p id="client-id-note" className="mt-6 text-[11.5px] leading-relaxed text-pfg/45">
                      Your ID is hashed on this device. It is never sent or stored.
                    </p>
                  </>
                )}
              </>
            )}
          </div>

          <div
            className={`relative flex items-center justify-between border-t px-6 py-3 font-mono text-[9.5px] uppercase tracking-[0.2em] sm:px-8 ${session ? "border-paper/10 bg-[#123b30] text-paper/45" : "border-pfg/10 text-pfg/40"}`}
          >
            <span className="[@media(hover:none)]:invisible">Esc to close</span>
            <span className="flex items-center gap-1.5">
              <Lock className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" /> {https ? "TLS · SHA-256" : "SHA-256"}
            </span>
          </div>
        </motion.div>
        {showWelcome && session ? <Welcome record={session.record} onEnter={() => setSession({ ...session, welcomeShown: true })} /> : null}
      </OverlayHost>
    </motion.div>
  );
}
