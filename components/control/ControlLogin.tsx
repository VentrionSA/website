"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Fingerprint, KeyRound, Lock, LockKeyhole, ShieldCheck, X } from "lucide-react";
import { LogoWordmark } from "@/components/brand/Logo";

/** SHA-256 of a string, as lowercase hex (Web Crypto). */
async function sha256(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function randomHex(bytes: number) {
  const values = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(values, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

const STEPS = [
  { label: "Hashing passphrase on this device", detail: "SHA-256" },
  { label: "Securing the channel", detail: "TLS 1.3" },
  { label: "Verifying operator credentials", detail: "Server check" },
  { label: "Sealing the session", detail: "HMAC-SHA256" },
] as const;

type StepState = "idle" | "active" | "done" | "failed";

/** Columns of hexadecimal drifting upwards behind the panel: the cipher field. */
function CipherField() {
  const [columns, setColumns] = useState<{ text: string; left: number; duration: number; delay: number; opacity: number }[]>([]);
  useEffect(() => {
    const count = Math.min(28, Math.max(10, Math.round(window.innerWidth / 52)));
    setColumns(
      Array.from({ length: count }, (_, i) => ({
        // the run repeats once, so rising by half its height loops without a seam
        text: ((run) => `${run} ${run}`)(Array.from({ length: 40 }, () => randomHex(2)).join(" ")),
        left: (i + 0.5) * (100 / count),
        duration: 38 + Math.random() * 40,
        delay: -Math.random() * 60,
        opacity: 0.05 + Math.random() * 0.09,
      })),
    );
  }, []);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {columns.map((c, i) => (
        <p
          key={i}
          className="control-cipher absolute top-0 w-[1ch] break-all font-mono text-[11px] leading-[1.9] text-[#9fd3bd]"
          style={{ left: `${c.left}%`, opacity: c.opacity, animationDuration: `${c.duration}s`, animationDelay: `${c.delay}s` }}
        >
          {c.text}
        </p>
      ))}
    </div>
  );
}

export function ControlLogin() {
  const router = useRouter();
  const [operator, setOperator] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [digest, setDigest] = useState("");
  const [steps, setSteps] = useState<StepState[]>(STEPS.map(() => "idle"));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [fingerprint, setFingerprint] = useState("");
  const [clock, setClock] = useState("");
  const [shake, setShake] = useState(0);
  const operatorRef = useRef<HTMLInputElement>(null);

  // a fresh random fingerprint for this sign-in, and the time in Riyadh
  useEffect(() => {
    setFingerprint(randomHex(16).match(/.{4}/g)!.join("·"));
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    const tick = () => setClock(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    operatorRef.current?.focus();
    return () => window.clearInterval(id);
  }, []);

  // the passphrase is hashed as it is typed: only this digest ever leaves the device
  useEffect(() => {
    let live = true;
    if (!passphrase) {
      setDigest("");
      return;
    }
    if (!window.crypto?.subtle) return;
    sha256(passphrase).then((d) => live && setDigest(d));
    return () => {
      live = false;
    };
  }, [passphrase]);

  const setStep = (i: number, state: StepState) => setSteps((s) => s.map((v, j) => (j === i ? state : v)));
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!operator.trim() || !passphrase) {
      setMessage({ tone: "error", text: "Enter your operator ID and passphrase." });
      setShake((n) => n + 1);
      return;
    }
    if (!window.crypto?.subtle) {
      setMessage({ tone: "error", text: "This browser cannot hash securely here. Open the portal over HTTPS." });
      return;
    }
    setBusy(true);
    setMessage(null);
    setSteps(STEPS.map(() => "idle"));

    setStep(0, "active");
    const hashed = await sha256(passphrase);
    await pause(420);
    setStep(0, "done");
    setStep(1, "active");
    const request = fetch("/api/control/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operator, digest: hashed }),
    })
      .then(async (r) => ((await r.json()) as { status: string; retryAfter?: number }))
      .catch(() => ({ status: "error" }) as { status: string; retryAfter?: number });
    await pause(380);
    setStep(1, "done");
    setStep(2, "active");
    const answer = await request;

    if (answer.status === "granted") {
      setStep(2, "done");
      setStep(3, "active");
      await pause(420);
      setStep(3, "done");
      setMessage({ tone: "ok", text: "Access granted. Opening the Staff Portal…" });
      setPassphrase("");
      router.refresh();
      return;
    }

    setStep(2, "failed");
    setBusy(false);
    setShake((n) => n + 1);
    setMessage({
      tone: "error",
      text:
        answer.status === "denied"
          ? "Access denied. The operator ID or passphrase was not recognised."
          : answer.status === "limited"
            ? `Too many attempts. Try again in ${Math.ceil((answer.retryAfter ?? 60) / 60)} minutes.`
            : "The secure service could not be reached. Try again.",
    });
  }

  const shortDigest = digest ? `${digest.slice(0, 12)}…${digest.slice(-12)}` : "";

  return (
    <main id="main" className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#06120e] px-4 py-16 text-[#e9efe9]">
      {/* depth: a green glow, a fine grid, and the cipher field */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(70%_55%_at_50%_38%,rgba(46,110,86,0.35),transparent_70%),radial-gradient(40%_40%_at_85%_90%,rgba(181,35,54,0.12),transparent_70%)]" />
      <div aria-hidden="true" className="control-grid absolute inset-0 -z-10" />
      <CipherField />

      <div key={shake} className={`relative w-full max-w-[430px] ${shake ? "control-shake" : ""}`}>
        {/* the panel */}
        <div className="relative overflow-hidden rounded-[22px] border border-white/10 bg-[#0b1d17]/80 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl">
          <div aria-hidden="true" className="control-scan pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(159,211,189,0.09),transparent)]" />

          <div className="px-7 pb-7 pt-8 sm:px-9">
            <div className="flex items-center gap-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/ventrion-admin-180.png" alt="" width={48} height={48} className="h-12 w-12" />
              <div>
                <LogoWordmark className="h-[13px] w-auto text-[#f4f0e6]" />
                <p className="mt-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.34em] text-[#9fd3bd]">Staff Portal</p>
              </div>
              <span className="ml-auto flex items-center gap-1.5 rounded-full border border-[#9fd3bd]/25 bg-[#9fd3bd]/[0.07] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9fd3bd]">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#5fd39b]/70" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-[#5fd39b]" />
                </span>
                Secure
              </span>
            </div>

            <h1 className="mt-8 font-serif text-[2rem] font-medium leading-[1.05] text-[#f4f0e6]">Restricted access</h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#e9efe9]/60">
              Ventrion in-house operations. Authorised operators only.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {[
                { icon: Lock, label: "TLS 1.3" },
                { icon: Fingerprint, label: "SHA-256" },
                { icon: ShieldCheck, label: "HMAC seal" },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#e9efe9]/70">
                  <Icon className="h-3 w-3 text-[#9fd3bd]" strokeWidth={1.75} aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>

            <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
              <label className="block">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#e9efe9]/55">Operator ID</span>
                <span className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-black/25 px-4 transition-colors focus-within:border-[#9fd3bd]/60 focus-within:bg-black/35">
                  <KeyRound className="h-4 w-4 shrink-0 text-[#9fd3bd]/80" strokeWidth={1.5} aria-hidden="true" />
                  <input
                    ref={operatorRef}
                    name="operator"
                    autoComplete="username"
                    autoCapitalize="characters"
                    spellCheck={false}
                    value={operator}
                    onChange={(e) => setOperator(e.target.value)}
                    disabled={busy}
                    className="h-12 w-full bg-transparent font-mono text-[16px] uppercase tracking-[0.18em] text-[#f4f0e6] outline-none placeholder:text-[#e9efe9]/25"
                    placeholder="•••"
                  />
                </span>
              </label>

              <label className="block">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#e9efe9]/55">Passphrase</span>
                <span className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-black/25 px-4 transition-colors focus-within:border-[#9fd3bd]/60 focus-within:bg-black/35">
                  <LockKeyhole className="h-4 w-4 shrink-0 text-[#9fd3bd]/80" strokeWidth={1.5} aria-hidden="true" />
                  <input
                    type="password"
                    name="passphrase"
                    autoComplete="current-password"
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    disabled={busy}
                    className="h-12 w-full bg-transparent font-mono text-[16px] tracking-[0.3em] text-[#f4f0e6] outline-none placeholder:text-[#e9efe9]/25"
                    placeholder="••••••••"
                  />
                </span>
                <span className="mt-2 flex items-center gap-2 font-mono text-[10.5px] tracking-[0.06em] text-[#e9efe9]/45" aria-live="off">
                  <span className="text-[#9fd3bd]/80">SHA-256</span>
                  <span aria-hidden="true">▸</span>
                  <span className="truncate">{shortDigest || "awaiting input"}</span>
                </span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="group relative mt-2 flex h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-[#b52336] font-sans text-[13px] font-semibold uppercase tracking-[0.22em] text-[#f4f0e6] shadow-[0_18px_40px_-20px_rgba(181,35,54,0.9)] transition-colors hover:bg-[#c42a3e] disabled:cursor-wait disabled:opacity-90"
              >
                <span aria-hidden="true" className="control-sheen absolute inset-y-0 -left-1/2 w-1/2 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.18),transparent)]" />
                <Lock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                {busy ? "Authenticating" : "Authenticate"}
              </button>
            </form>

            {/* the handshake, step by step */}
            <ol className={`mt-6 space-y-2 transition-opacity duration-500 ${steps.some((s) => s !== "idle") ? "opacity-100" : "opacity-40"}`} aria-live="polite">
              {STEPS.map((step, i) => {
                const state = steps[i];
                return (
                  <li key={step.label} className="flex items-center gap-3 font-mono text-[11px] tracking-[0.04em]">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        state === "done"
                          ? "border-[#5fd39b] bg-[#5fd39b]/15 text-[#5fd39b]"
                          : state === "failed"
                            ? "border-[#e5687a] bg-[#e5687a]/15 text-[#e5687a]"
                            : state === "active"
                              ? "border-[#9fd3bd] text-[#9fd3bd]"
                              : "border-white/15 text-transparent"
                      }`}
                    >
                      {state === "done" ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : null}
                      {state === "failed" ? <X className="h-2.5 w-2.5" strokeWidth={3} /> : null}
                      {state === "active" ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#9fd3bd]" /> : null}
                    </span>
                    <span className={state === "idle" ? "text-[#e9efe9]/40" : "text-[#e9efe9]/80"}>{step.label}</span>
                    <span className="ml-auto hidden shrink-0 text-[#e9efe9]/35 sm:inline">{step.detail}</span>
                  </li>
                );
              })}
            </ol>

            {message ? (
              <p
                role={message.tone === "error" ? "alert" : "status"}
                className={`mt-5 rounded-xl border px-4 py-3 text-[13px] leading-snug ${
                  message.tone === "error" ? "border-[#e5687a]/30 bg-[#e5687a]/10 text-[#f3b7c0]" : "border-[#5fd39b]/30 bg-[#5fd39b]/10 text-[#bdebd3]"
                }`}
              >
                {message.text}
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-3 border-t border-white/[0.07] bg-black/20 px-7 py-3.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#e9efe9]/40 sm:px-9">
            <span className="truncate">Session {fingerprint || "…"}</span>
            <span className="ml-auto shrink-0 tabular-nums">RUH {clock || "--:--:--"}</span>
          </div>
        </div>

        <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-[#e9efe9]/30">
          Ventrion · Internal system · Not for client use
        </p>
      </div>
    </main>
  );
}
