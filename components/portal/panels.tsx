"use client";

import { useState } from "react";
import { ArrowRight, CalendarCheck, Check, Loader2, X } from "lucide-react";
import type { PipelineEntry, SpecSheet } from "@/lib/client-portal";
import { CroppedCorners } from "@/components/brand/Emblem";
import { Sheet } from "./ui";

/** A product's specification, in Ventrion's own structure: whatever form it arrived in. */
export function SpecSheetPanel({ spec, entry, onClose }: { spec: SpecSheet; entry: PipelineEntry; onClose: () => void }) {
  const table = spec.table;
  const highlight = table?.highlight;
  return (
    <Sheet label={`${spec.product} specification`} onClose={onClose} wide>
      <div className="flex items-start justify-between gap-4 border-b border-pfg/10 px-5 pb-4 pt-5 sm:px-8">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-pfg/50">
            Specification{entry.ref ? <span className="text-pfg/75"> · {entry.ref}</span> : null}
          </p>
          <h3 className="mt-2 font-sans text-[1.7rem] font-semibold leading-[1.05] sm:text-[2rem]">{spec.product}</h3>
          <p className="mt-1.5 text-[13.5px] text-pfg/65">{entry.company ?? entry.counterparty}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close the specification" className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center text-pfg/60 hover:text-pfg">
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="px-5 pb-7 pt-5 sm:px-8">
        {spec.description ? <p className="max-w-[38rem] text-[14.5px] leading-relaxed text-pfg/80">{spec.description}</p> : null}

        {table && table.rows.length ? (
          <section className="mt-6">
            <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-pfg/55">Quality</h4>
            <div className="mt-3 overflow-x-auto border border-pfg/12" data-lenis-prevent>
              <table className="w-full min-w-max border-collapse text-left text-[13px]">
                <thead>
                  <tr className="bg-pfg/[0.05]">
                    <th scope="col" className="sticky left-0 z-[1] bg-pbg px-3 py-2.5 font-mono text-[9.5px] font-normal uppercase tracking-[0.16em] text-pfg/55">
                      Parameter
                    </th>
                    {table.columns.map((column, i) => (
                      <th
                        key={column + i}
                        scope="col"
                        className={`px-3 py-2.5 text-center font-mono text-[9.5px] font-normal uppercase tracking-[0.16em] ${i === highlight ? "bg-pgold/15 text-pgold" : "text-pfg/55"}`}
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row) => (
                    <tr key={row.parameter} className="border-t border-pfg/10 align-top">
                      <th scope="row" className="sticky left-0 z-[1] max-w-[13rem] bg-pbg px-3 py-2.5 font-normal leading-snug text-pfg/85">
                        {row.parameter}
                      </th>
                      {table.columns.map((column, i) => (
                        <td key={column + i} className={`px-3 py-2.5 leading-snug [font-variant-numeric:tabular-nums] ${i === highlight ? "bg-pgold/10 font-medium text-pfg" : "text-pfg/80"}`}>
                          {row.values[i] || "—"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {table.caption ? <p className="mt-2 text-[12px] leading-relaxed text-pfg/55">{table.caption}</p> : null}
          </section>
        ) : null}

        {spec.terms?.length ? (
          <section className="mt-7">
            <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-pfg/55">Commercial terms</h4>
            <dl className="mt-3 grid gap-px overflow-hidden border border-pfg/12 bg-pfg/10 sm:grid-cols-2">
              {spec.terms.map((term) => (
                <div key={term.label} className="bg-pbg px-3 py-2.5">
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-pfg/50">{term.label}</dt>
                  <dd className="mt-1 text-[13.5px] leading-snug text-pfg">{term.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {spec.notes?.length ? (
          <section className="mt-7">
            <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-pfg/55">Notes</h4>
            <ul className="mt-3 space-y-2">
              {spec.notes.map((note) => (
                <li key={note} className="border-l-2 border-pgold/60 pl-3 text-[13.5px] leading-relaxed text-pfg/80">
                  {note}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {spec.source ? <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-pfg/40">Source · {spec.source}</p> : null}
      </div>
    </Sheet>
  );
}

/** "Request a meeting": asked, confirmed, and thanked for, all in one panel, the emblem cropped into its corners. */
export function MeetingPanel({ entry, fingerprint, onClose }: { entry: PipelineEntry; fingerprint: string; onClose: () => void }) {
  const [state, setState] = useState<"ask" | "sending" | "sent" | "error">("ask");
  const name = entry.company ?? entry.counterparty;
  const short = entry.counterparty;

  const send = async () => {
    setState("sending");
    try {
      const response = await fetch("/api/portal/meeting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerprint, ref: entry.ref }),
      });
      const data = (await response.json()) as { status: string };
      setState(data.status === "sent" ? "sent" : "error");
    } catch {
      setState("error");
    }
  };

  return (
    <Sheet label="Request a meeting" onClose={onClose}>
      <div className="relative isolate overflow-hidden px-6 pb-7 pt-6 sm:px-8 sm:pt-7">
        <CroppedCorners variant="original" size="w-36" className="text-pfg/[0.12]" />
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-pfg/50">
            Request a meeting{entry.ref ? <span className="text-pfg/75"> · {entry.ref}</span> : null}
          </p>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 flex h-9 w-9 items-center justify-center text-pfg/60 hover:text-pfg">
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {state === "sent" ? (
          <div className="mt-4" role="status">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-pmint/50 text-pmint">
              <Check className="h-6 w-6" strokeWidth={1.75} />
            </span>
            <h3 className="mt-5 font-sans text-[1.7rem] font-semibold leading-tight">Request received.</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-pfg/75">
              Thank you. Ventrion has your request and will be in touch shortly to arrange your meeting with {short}.
            </p>
            <button type="button" onClick={onClose} className="mt-7 w-full border border-pfg/25 px-5 py-3.5 font-text text-[15.5px] transition-colors hover:border-pfg/60">
              Close
            </button>
          </div>
        ) : state === "error" ? (
          <div className="mt-4" role="alert">
            <h3 className="font-sans text-[1.5rem] font-semibold leading-tight">Not sent.</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-pfg/75">Your request could not be sent just now. Please try again shortly, or contact Ventrion directly.</p>
            <div className="mt-7 flex gap-3">
              <button type="button" onClick={onClose} className="flex-1 border border-pfg/25 px-5 py-3.5 font-text text-[15.5px] hover:border-pfg/60">
                Close
              </button>
              <button type="button" onClick={send} className="flex-1 bg-burgundy px-5 py-3.5 font-text text-[15.5px] text-paper hover:bg-burgundy-deep">
                Try again
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-pfg/25 text-pfg/80">
              <CalendarCheck className="h-6 w-6" strokeWidth={1.5} />
            </span>
            <h3 className="mt-5 font-sans text-[1.7rem] font-semibold leading-[1.1]">Do you wish to meet with {name}?</h3>
            <p className="mt-3 text-[14.5px] leading-relaxed text-pfg/70">Confirm, and Ventrion will arrange it with you.</p>
            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={state === "sending"}
                className="flex-1 border border-pfg/25 px-5 py-3.5 font-text text-[15.5px] transition-colors hover:border-pfg/60 disabled:opacity-50"
              >
                No
              </button>
              <button
                type="button"
                onClick={send}
                disabled={state === "sending"}
                className="flex flex-[1.4] items-center justify-between gap-3 bg-burgundy px-5 py-3.5 font-text text-[15.5px] text-paper transition-colors hover:bg-burgundy-deep disabled:opacity-60"
              >
                {state === "sending" ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} /> Sending…
                  </span>
                ) : (
                  "Yes, confirm"
                )}
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </Sheet>
  );
}
