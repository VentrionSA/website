"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Copy, ExternalLink, Mail, MessageCircle, Phone, ShieldAlert, X } from "lucide-react";
import type { Profile } from "@/lib/control/profiles";
import { formatWhen } from "./format";

/**
 * Report to the authorities: the right official channel in Saudi Arabia for what has been
 * found (police for crimes, threats and anyone wanted under an INTERPOL notice; Nazaha for
 * corruption; SAFIU for suspected money laundering), a factual summary of the profile to
 * hand over, and a record in the profile that a report was made. The portal does not send
 * anything itself.
 */

const CHANNELS = ["Police (911 / 999)", "Kollona Amn app", "Nazaha (980)", "SAFIU, through the bank", "Other authority"] as const;

function summaryOf(profile: Profile) {
  const lines = [
    `Profile: ${profile.name}${profile.market ? ` (${profile.market})` : ""}`,
    profile.role ? `Role: ${profile.role}` : "",
    profile.known.length ? `People known there: ${profile.known.map((c) => (c.role && c.role !== c.name ? `${c.name} (${c.role})` : c.name)).join(", ")}` : "",
    profile.introducedBy.name ? `Introduced by: ${profile.introducedBy.name} (${profile.introducedBy.side === "inside" ? "from inside" : profile.introducedBy.side === "outside" ? "from outside" : "side not recorded"})` : "",
    profile.stage ? `Stage: ${profile.stage}` : "",
    profile.currentStep ? `Current step: ${profile.currentStep}` : "",
    "",
    "Events (Riyadh time):",
    ...[...profile.events].sort((a, b) => a.at.localeCompare(b.at)).map((e) => `- ${formatWhen(e.at)}: ${e.text}`),
  ];
  return lines.filter((line, i) => line !== "" || i === 6).join("\n");
}

export function ReportDialog({ profile, onClose, onRecord }: { profile: Profile; onClose: () => void; onRecord: (channel: string) => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const [channel, setChannel] = useState<string>(CHANNELS[0]);
  const [copied, setCopied] = useState(false);
  const summary = summaryOf(profile);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const link = "inline-flex items-center gap-1.5 rounded-full border border-[#123b30]/20 bg-white px-3 py-1.5 text-[13px] font-medium text-[#123b30] transition-colors hover:border-[#123b30]/50";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#04110c]/60 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-title"
        className="max-h-[92svh] w-full overflow-y-auto overscroll-contain rounded-t-[22px] bg-[#f7f4ec] text-[#123b30] shadow-2xl outline-none sm:max-w-[34rem] sm:rounded-[22px]"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#123b30]/10 bg-[#f7f4ec]/95 px-5 pb-4 pt-5 backdrop-blur sm:px-6">
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#b52336]">
              <ShieldAlert className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" /> Report to the authorities
            </p>
            <h2 id="report-title" className="mt-1.5 break-words font-serif text-[1.7rem] leading-tight">
              {profile.name}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-[#123b30]/5">
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-5 px-5 pb-6 pt-5 sm:px-6">
          <p className="rounded-2xl bg-[#b52336] px-4 py-3 text-[14px] leading-relaxed text-white">
            In an emergency, call <a href="tel:911" className="font-semibold underline underline-offset-2">911</a> (Riyadh, Makkah, Madinah and the
            Eastern Province) or <a href="tel:999" className="font-semibold underline underline-offset-2">999</a>.
          </p>

          <p className="flex gap-2.5 rounded-2xl border border-[#b9852c]/35 bg-[#b9852c]/[0.08] px-4 py-3 text-[13.5px] leading-relaxed text-[#6d4f19]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>
              Do not let the person or company know that a report is being made, do not investigate further yourself,
              and keep every message and document as it is.
            </span>
          </p>

          <section>
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em]">Crimes, threats, wanted persons</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#123b30]/80">
              Report to the police. A person wanted under an INTERPOL notice is also reported to the police: INTERPOL
              works through each country&rsquo;s police.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href="tel:911" className={link}>
                <Phone className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" /> 911
              </a>
              <a href="tel:999" className={link}>
                <Phone className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" /> 999
              </a>
              <a href="https://apps.apple.com/us/app/-/id1085635249" target="_blank" rel="noopener noreferrer" className={link}>
                Kollona Amn app <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </a>
              <a href="https://www.interpol.int/en/How-we-work/Notices/View-Red-Notices" target="_blank" rel="noopener noreferrer" className={link}>
                INTERPOL Red Notices <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </section>

          <section>
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em]">Corruption or bribery</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#123b30]/80">Nazaha, the Oversight and Anti-Corruption Authority.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href="tel:980" className={link}>
                <Phone className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" /> 980
              </a>
              <a href="https://wa.me/966539980980" target="_blank" rel="noopener noreferrer" className={link}>
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" /> WhatsApp
              </a>
              <a href="mailto:980@nazaha.gov.sa" className={link}>
                <Mail className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" /> 980@nazaha.gov.sa
              </a>
            </div>
          </section>

          <section>
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em]">Suspected money laundering</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#123b30]/80">
              Goes to the Saudi Financial Intelligence Unit (SAFIU). Ask your bank&rsquo;s compliance officer, or the
              police, how to file it.
            </p>
          </section>

          <section className="rounded-2xl border border-[#123b30]/12 bg-white/70 p-4">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em]">The facts, to hand over</h3>
            <pre className="mt-3 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-[#123b30]/[0.04] p-3 font-mono text-[11.5px] leading-relaxed text-[#123b30]/85">
              {summary}
            </pre>
            <button
              type="button"
              onClick={copy}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#123b30]/20 px-4 py-2 text-[13.5px] font-medium transition-colors hover:border-[#123b30]/50"
            >
              {copied ? <Check className="h-4 w-4 text-[#2f7a5b]" strokeWidth={2} aria-hidden="true" /> : <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
              {copied ? "Copied" : "Copy the summary"}
            </button>
          </section>

          <section className="rounded-2xl border border-[#b52336]/25 bg-[#b52336]/[0.04] p-4">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8f1b2c]">Once the report is made</h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#123b30]/75">
              Record it here: the profile is flagged, the report goes into its events log, and its priority drops to the
              bottom.
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="h-11 w-full min-w-0 rounded-xl border border-[#123b30]/20 bg-white px-3 text-[14px] sm:flex-1"
                aria-label="Reported to"
              >
                {CHANNELS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onRecord(channel)}
                className="h-11 shrink-0 rounded-xl bg-[#b52336] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#8f1b2c]"
              >
                Record the report
              </button>
            </div>
          </section>

          <p className="text-[12px] leading-relaxed text-[#123b30]/55">
            The portal does not contact anyone itself: reports are made through the channels above.
          </p>
        </div>
      </div>
    </div>
  );
}
