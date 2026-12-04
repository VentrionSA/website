"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  FileText,
  Globe2,
  Landmark,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  Upload,
  UserRound,
  Users,
} from "lucide-react";
import {
  DOC_STAGES,
  EXPEDITE_AFTER_DAYS,
  railStages,
  type DealStage,
  type DocStage,
  type PipelineEntry,
  type PipelineTone,
  type PortalDocument,
  type Product,
} from "@/lib/client-portal";
import { MeetingPanel, SpecSheetPanel } from "./panels";
import { OrgMark, Place, daysSince, formatDate, useOverlay } from "./ui";

/**
 * One trade, followed like a shipment: its reference and standing, the counterparty (with
 * their logo, flag and what they are procuring, each product opening its specification),
 * the stage rail, the terms, what it is waiting on, the counterparty's file, the supporting
 * documents for each stage (one click opens them), and every movement. A client can ask for
 * a meeting with the counterparty, or for a follow-up when a trade has not moved for a week.
 *
 * The Staff Portal shows the same card, with its own additions (`staff`): who Ventrion
 * knows there, the requests made about this trade, and uploads for documents and logos.
 */

export type StaffTools = {
  known?: { name: string; role?: string }[];
  requests?: { at: string; kind: "meeting" | "expedite" }[];
  uploadDoc: (ref: string, stage: DocStage, file: File) => Promise<string | null>;
  removeDoc: (ref: string, stage: DocStage) => Promise<boolean>;
  uploadLogo: (ref: string, file: File) => Promise<string | null>;
};

const TONE: Record<PipelineTone, { label: string; color: string; dot: string }> = {
  progress: { label: "Moving", color: "text-pmint", dot: "bg-pmint" },
  waiting: { label: "Awaiting counterparty", color: "text-pgold", dot: "bg-pgold" },
  todo: { label: "Action needed", color: "text-pred", dot: "bg-pred" },
  prospective: { label: "In discussion", color: "text-pgold", dot: "bg-pgold" },
  done: { label: "Completed", color: "text-pmint", dot: "bg-pmint" },
};

/** The rail: filled to the current stage, and half-way on once that stage's document is in. */
function Rail({ stage, half }: { stage: DealStage; half: boolean }) {
  const stages = railStages(stage);
  const n = stages.length;
  const current = Math.max(0, stages.indexOf(stage));
  const reach = Math.min(n - 1, current + (half ? 0.5 : 0));
  const pct = n > 1 ? (reach / (n - 1)) * 100 : 100;
  // seven stops on a phone: every other name drops a line, so none collide
  const stagger = n >= 7;
  const at = (i: number) => `calc(7px + (100% - 14px) * ${n > 1 ? i / (n - 1) : 0})`;
  return (
    <div className="mt-5" role="img" aria-label={`Stage ${current + 1} of ${n}: ${stage}${half ? ", its document received" : ""}`}>
      <div className="relative h-[15px]">
        <div className="absolute left-[7px] right-[7px] top-[6px] h-[3px] rounded-full bg-pfg/12" />
        <div className="absolute left-[7px] top-[6px] h-[3px] rounded-full bg-[linear-gradient(90deg,var(--color-pmint),#b52336)]" style={{ width: `calc((100% - 14px) * ${pct / 100})` }} />
        {half && current < n - 1 ? (
          <span className="absolute top-[4px] h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-burgundy shadow-[0_0_0_3px_rgba(181,35,54,0.25)]" style={{ left: at(reach) }} />
        ) : null}
        {stages.map((s, i) => {
          const done = i < current;
          const now = i === current;
          return (
            <span key={s} className="absolute top-0 -translate-x-1/2" style={{ left: at(i) }}>
              {now ? (
                <span className="relative flex h-[15px] w-[15px]">
                  <span className="absolute inset-0 animate-ping rounded-full bg-burgundy/60 [animation-duration:2.2s]" />
                  <span className="relative h-[15px] w-[15px] rounded-full bg-burgundy ring-[3px] ring-pbg" />
                </span>
              ) : (
                <span className={`mt-[3px] block h-[9px] w-[9px] rounded-full ring-[3px] ring-pbg ${done ? "bg-pmint" : "bg-pfg/25"}`} />
              )}
            </span>
          );
        })}
      </div>
      <div className={`relative mt-2.5 ${stagger ? "h-[1.95rem]" : "h-4"}`}>
        {stages.map((s, i) => {
          const first = i === 0;
          const last = i === n - 1;
          const style = first ? { left: 0 } : last ? { right: 0 } : { left: at(i) };
          const drop = stagger && i % 2 === 1 ? "top-[1.05rem]" : "top-0";
          return (
            <span
              key={s}
              className={`absolute whitespace-nowrap font-mono text-[9.5px] tracking-[0.1em] ${drop} ${first || last ? "" : "-translate-x-1/2"} ${
                i === current ? "text-pfg" : i < current ? "text-pfg/60" : "text-pfg/35"
              }`}
              style={style}
            >
              {s}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="min-w-0 bg-pbg px-3 py-2.5">
      <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-pfg/50">{label}</dt>
      <dd className="mt-1 break-words text-[14px] leading-snug text-pfg">{value}</dd>
    </div>
  );
}

/** Product fact cell: shows product names, each with a spec sheet button if available. */
function ProductFact({ entry }: { entry: PipelineEntry }) {
  const overlay = useOverlay();
  const products: Product[] = entry.products?.length ? entry.products : entry.product ? [{ name: entry.product }] : [];
  if (!products.length) return null;
  const verb = entry.side === "Seller" ? "Supplying" : "Procuring";
  return (
    <div className="min-w-0 bg-pbg px-3 py-2.5">
      <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-pfg/50">{verb}</dt>
      <dd className="mt-1 flex flex-wrap items-center gap-1">
        {products.map((product, i) => (
          <span key={product.name} className="inline-flex items-center gap-0.5">
            {i > 0 ? <span className="mr-0.5 text-[12px] text-pfg/40">&amp;</span> : null}
            {product.spec ? (
              <button
                type="button"
                onClick={() => overlay.open(<SpecSheetPanel spec={product.spec!} entry={entry} onClose={overlay.close} />)}
                className="inline-flex items-center gap-1 text-[14px] text-pfg underline decoration-pfg/30 underline-offset-2 hover:decoration-pfg"
                aria-label={`${product.name}: open the specification`}
              >
                {product.name}
                <FileText className="h-3 w-3 text-pfg/50" strokeWidth={1.6} aria-hidden="true" />
              </button>
            ) : (
              <span className="text-[14px] text-pfg">{product.name}</span>
            )}
          </span>
        ))}
      </dd>
    </div>
  );
}

/** "Procuring Sulphur & Urea": each product with a specification opens it. */
function Procuring({ entry }: { entry: PipelineEntry }) {
  const overlay = useOverlay();
  const products: Product[] = entry.products?.length ? entry.products : entry.product ? [{ name: entry.product }] : [];
  if (!products.length) return null;
  const verb = entry.side === "Seller" ? "Supplying" : "Procuring";
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1.5 text-[14px] text-pfg/70">
      <span>{verb}</span>
      {products.map((product, i) => (
        <span key={product.name} className="inline-flex items-center gap-1.5">
          {i > 0 ? <span className="text-pfg/45">{i === products.length - 1 ? "&" : ","}</span> : null}
          {product.spec ? (
            <button
              type="button"
              onClick={() => overlay.open(<SpecSheetPanel spec={product.spec!} entry={entry} onClose={overlay.close} />)}
              className="inline-flex items-center gap-1 rounded-full border border-pgold/45 bg-pgold/[0.08] px-2.5 py-0.5 text-[13.5px] text-pfg transition-colors hover:border-pgold hover:bg-pgold/15"
              aria-label={`${product.name}: open the specification`}
            >
              {product.name}
              <FileText className="h-3.5 w-3.5 text-pgold" strokeWidth={1.6} aria-hidden="true" />
            </button>
          ) : (
            <span className="text-pfg">{product.name}</span>
          )}
        </span>
      ))}
    </p>
  );
}

/** One slot per stage: LOI, SCO, FCO, SPA, ICPO. One click opens what has been received. */
function Documents({
  entry,
  docs,
  staff,
  clientKey,
  onChange,
}: {
  entry: PipelineEntry;
  docs: PortalDocument[];
  staff?: StaffTools;
  clientKey?: string;
  onChange: (docs: PortalDocument[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<DocStage | null>(null);
  const [target, setTarget] = useState<DocStage | null>(null);
  const ref = entry.ref ?? "";

  const upload = async (file: File | undefined) => {
    if (!file || !target || !staff) return;
    setBusy(target);
    const date = await staff.uploadDoc(ref, target, file);
    setBusy(null);
    if (date) {
      const others = docs.filter((d) => d.stage !== target);
      const prior = docs.find((d) => d.stage === target);
      const href = prior?.href ?? `/api/control/portal-docs?key=${clientKey ?? ""}&ref=${encodeURIComponent(ref)}&stage=${target}`;
      onChange([...others, { ...prior, stage: target, date, available: true, href }]);
    }
  };

  return (
    <div className="border-t border-pfg/10">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pfg/60 transition-colors hover:text-pfg sm:px-5"
      >
        Supporting documents
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={1.5} />
      </button>
      {open ? (
      <div className="px-4 pb-4 sm:px-5">
      <ul className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {DOC_STAGES.map((stage) => {
          const doc = docs.find((d) => d.stage === stage && d.available);
          const label = (
            <>
              <span className="font-mono text-[11px] tracking-[0.12em]">{stage}</span>
              <span className={`mt-1 text-[10.5px] leading-tight ${doc ? "text-pmint" : "text-pfg/40"}`}>
                {busy === stage ? "Uploading…" : doc ? (doc.date ? formatDate(doc.date).replace(/ \d{4}$/, "") : "Open") : "Pending"}
              </span>
            </>
          );
          return (
            <li key={stage} className="min-w-0">
              {doc?.href ? (
                <a
                  href={doc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={doc.title ? `${doc.title}: open` : `${stage}: open`}
                  className="flex h-full flex-col items-center justify-center gap-0 border border-pmint/45 bg-pmint/[0.08] px-1 py-2.5 text-center text-pfg transition-colors hover:border-pmint hover:bg-pmint/15"
                >
                  <FileText className="mb-1 h-4 w-4 text-pmint" strokeWidth={1.5} aria-hidden="true" />
                  {label}
                </a>
              ) : (
                <div className="flex h-full flex-col items-center justify-center border border-dashed border-pfg/15 px-1 py-2.5 text-center text-pfg/45">
                  <FileText className="mb-1 h-4 w-4 opacity-50" strokeWidth={1.5} aria-hidden="true" />
                  {label}
                </div>
              )}
              {staff ? (
                <div className="mt-1 flex justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setTarget(stage);
                      input.current?.click();
                    }}
                    disabled={busy !== null}
                    aria-label={`${doc ? "Replace" : "Upload"} the ${stage}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-pfg/55 hover:bg-pfg/10 hover:text-pfg disabled:opacity-40"
                  >
                    {busy === stage ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />}
                  </button>
                  {doc ? (
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Remove the ${stage} from ${entry.company ?? entry.counterparty}?`)) return;
                        if (await staff.removeDoc(ref, stage)) onChange(docs.filter((d) => d.stage !== stage));
                      }}
                      aria-label={`Remove the ${stage}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-pfg/45 hover:bg-pred/10 hover:text-pred"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      {staff ? <input ref={input} type="file" className="hidden" accept="application/pdf,image/*,.doc,.docx" onChange={(e) => void upload(e.target.files?.[0]).finally(() => (e.target.value = ""))} /> : null}
      </div>
      ) : null}
    </div>
  );
}

/** The counterparty's file: the company, where it is, who the client deals with there. */
function CounterpartyFile({ entry, staff }: { entry: PipelineEntry; staff?: StaffTools }) {
  const [open, setOpen] = useState(false);
  const c = entry.contact;
  const known = staff?.known?.filter((k) => k.name) ?? [];
  return (
    <div className="border-t border-pfg/10">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pfg/60 transition-colors hover:text-pfg sm:px-5"
      >
        Counterparty file
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={1.5} />
      </button>
      {open ? (
        <div className="px-4 pb-4 sm:px-5">
          <p className="font-sans text-[1.25rem] leading-snug text-pfg">{entry.company ?? entry.counterparty}</p>
          {entry.about ? <p className="mt-2 text-[13.5px] leading-relaxed text-pfg/75">{entry.about}</p> : null}
          <dl className="mt-3 grid gap-px overflow-hidden border border-pfg/10 bg-pfg/10 sm:grid-cols-2">
            {entry.address || entry.country ? (
              <div className="bg-pbg px-3 py-2.5 sm:col-span-2">
                <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-pfg/50">
                  <MapPin className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" /> {entry.address ? "Headquarters" : "Based in"}
                </dt>
                <dd className="mt-1 text-[14px] leading-snug text-pfg">
                  {entry.address ?? <Place code={entry.country} city={entry.city} />}
                </dd>
              </div>
            ) : null}
            {c?.name ? (
              <div className="bg-pbg px-3 py-2.5">
                <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-pfg/50">
                  <UserRound className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" /> Counterparty
                </dt>
                <dd className="mt-1 text-[14px] leading-snug text-pfg">
                  {c.name}
                  {c.title ? <span className="block text-[12.5px] text-pfg/60">{c.title}</span> : null}
                </dd>
              </div>
            ) : null}
            {entry.website ? (
              <div className="bg-pbg px-3 py-2.5">
                <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-pfg/50">
                  <Globe2 className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" /> Website
                </dt>
                <dd className="mt-1 break-all text-[14px] text-pfg">{entry.website}</dd>
              </div>
            ) : null}
            {entry.registration ? (
              <div className="bg-pbg px-3 py-2.5">
                <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-pfg/50">
                  <Landmark className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" /> Registration
                </dt>
                <dd className="mt-1 text-[14px] text-pfg">{entry.registration}</dd>
              </div>
            ) : null}
          </dl>
          {staff ? (
            <div className="mt-3 border border-dashed border-pgold/40 bg-pgold/[0.05] px-3 py-2.5">
              <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-pgold">
                <Users className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" /> Who we know · staff only
              </p>
              {known.length ? (
                <ul className="mt-1.5 space-y-1">
                  {known.map((k) => (
                    <li key={k.name} className="text-[14px] leading-snug text-pfg">
                      {k.name}
                      {k.role ? <span className="text-pfg/60"> · {k.role}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-[13px] text-pfg/55">No one recorded yet. Add them in the profile below.</p>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function Expedite({ entry, fingerprint, days }: { entry: PipelineEntry; fingerprint: string; days: number | null }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  if (days === null || days < EXPEDITE_AFTER_DAYS || entry.stage === "ICPO" || entry.completed) return null;
  const send = async () => {
    setState("sending");
    try {
      const res = await fetch("/api/portal/expedite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerprint, ref: entry.ref }),
      });
      const data = (await res.json()) as { status: string };
      setState(data.status === "sent" ? "sent" : "error");
    } catch {
      setState("error");
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-pfg/10 px-4 py-3 sm:px-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-pgold">Idle {days} days</p>
      {state === "sent" ? (
        <p className="ml-auto font-mono text-[10px] uppercase tracking-[0.16em] text-pmint">Expedite requested</p>
      ) : state === "error" ? (
        <p className="ml-auto text-[13px] text-pfg/70">Not sent. Contact Ventrion directly.</p>
      ) : (
        <button
          type="button"
          onClick={send}
          disabled={state === "sending"}
          className="ml-auto border border-pgold/50 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-pgold transition-colors hover:bg-pgold hover:text-pbg disabled:opacity-50"
        >
          {state === "sending" ? "Sending…" : "Expedite"}
        </button>
      )}
    </div>
  );
}

export function TradeCard({ entry, fingerprint, staff, clientKey }: { entry: PipelineEntry; fingerprint?: string; staff?: StaffTools; clientKey?: string }) {
  const overlay = useOverlay();
  const [docs, setDocs] = useState<PortalDocument[]>(entry.documents ?? []);
  const [logo, setLogo] = useState(entry.logo);
  const [showReason, setShowReason] = useState(false);
  const logoInput = useRef<HTMLInputElement>(null);
  const tone = TONE[entry.tone ?? "waiting"];
  const stages = railStages(entry.stage);
  const expected = entry.next ?? stages[stages.indexOf(entry.stage) + 1];
  const days = daysSince(entry.updated);
  const events = [...(entry.events ?? [])].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const name = entry.company ?? entry.counterparty;
  // the current stage's document is in: the rail runs half-way on
  const half = docs.some((d) => d.stage === entry.stage && d.available);

  return (
    <li id={clientKey ? `trade-${clientKey}-${entry.ref}` : undefined} className="search-target overflow-hidden border border-pfg/12 bg-pcard">
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em]">
          <span className="text-pfg/45">
            Ref <span className="text-pfg/80">{entry.ref}</span>
          </span>
          <span className={`flex items-center gap-1.5 text-right ${tone.color}`}>
            <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${tone.dot}`} />
            {tone.label}
          </span>
        </div>

        <div className="mt-3.5 flex items-start gap-3.5">
          <div className="relative">
            <OrgMark name={entry.counterparty} logo={logo} logoBg={entry.logoBg} size={46} />
            {staff ? (
              <>
                <button
                  type="button"
                  onClick={() => logoInput.current?.click()}
                  aria-label={`Upload ${entry.counterparty}'s logo`}
                  className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-pfg text-pbg shadow"
                >
                  <Plus className="h-3 w-3" strokeWidth={2.5} />
                </button>
                <input
                  ref={logoInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file || !entry.ref) return;
                    const uri = await staff.uploadLogo(entry.ref, file);
                    if (uri) setLogo(uri);
                  }}
                />
              </>
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-sans text-[1.45rem] leading-[1.12] text-pfg sm:text-[1.7rem]">{name}</h3>
            {entry.country ? <Place code={entry.country} className="mt-2 text-[13.5px] text-pfg/75" /> : null}
          </div>
        </div>

        <p className="mt-4 text-[15px] leading-snug text-pfg">
          <span className="font-mono text-[12px] tracking-[0.1em] text-pred">{entry.stage}</span>
          <span className="text-pfg/40"> · </span>
          {entry.status}
        </p>

        <Rail stage={entry.stage} half={half} />

        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden border border-pfg/10 bg-pfg/10">
          <ProductFact entry={entry} />
          <Fact label="Quantity" value={entry.quantity} />
          <Fact label="Term" value={entry.term} />
          <Fact label={entry.eta ? "Next · expected" : "Next"} value={entry.completed ? "Complete" : expected ? (entry.eta ? `${expected} · ${formatDate(entry.eta)}` : expected) : "Complete"} />
        </dl>

        {entry.action ? (
          <div className="mt-4 border-l-2 border-pred bg-pred/[0.07] px-3.5 py-2.5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-pred">Action needed</p>
            <p className="mt-1 text-[14px] leading-relaxed text-pfg">{entry.action}</p>
          </div>
        ) : null}
        {entry.detail || entry.reason ? (
          <div className="mt-4 border-l-2 border-pgold bg-pgold/[0.07] px-3.5 py-2.5">
            {entry.detail ? <p className="text-[14px] leading-relaxed text-pfg">{entry.detail}</p> : null}
            {entry.reason ? (
              showReason ? (
                <p className={`text-[13.5px] leading-relaxed text-pgold ${entry.detail ? "mt-1" : ""}`}>{entry.reason}</p>
              ) : (
                <button type="button" onClick={() => setShowReason(true)} className={`font-mono text-[10px] uppercase tracking-[0.16em] text-pgold/60 hover:text-pgold ${entry.detail ? "mt-2 block" : ""}`}>
                  Show details ↓
                </button>
              )
            ) : null}
          </div>
        ) : null}
      </div>

      <CounterpartyFile entry={entry} staff={staff} />
      <Documents entry={entry} docs={docs} staff={staff} clientKey={clientKey} onChange={setDocs} />

      {events.length ? (
        <div className="border-t border-pfg/10 px-4 py-4 sm:px-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-pfg/60">Movement</p>
          <ol className="mt-3 space-y-0 border-l border-pfg/15 pl-4">
            {events.map((ev, i) => (
              <li key={`${ev.date}-${i}`} className="relative pb-3 last:pb-0">
                <span aria-hidden="true" className={`absolute -left-[1.3rem] top-[0.4rem] h-2 w-2 rounded-full ring-[3px] ring-pbg ${i === 0 ? "bg-burgundy" : "bg-pmint"}`} />
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-mono text-[10px] tracking-[0.12em] text-pfg/45">{formatDate(ev.date)}</span>
                  <span className={`text-[13.5px] ${i === 0 ? "text-pfg" : "text-pfg/70"}`}>{ev.label}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {staff?.requests?.length ? (
        <div className="border-t border-pfg/10 px-4 py-3 sm:px-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-pfg/55">Requests from the client</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {staff.requests.map((r) => (
              <li key={r.at + r.kind} className="rounded-full border border-pred/40 px-2.5 py-1 text-[12px] text-pfg">
                {r.kind === "meeting" ? "Meeting requested" : "Expedite requested"} · {formatDate(r.at)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {fingerprint && !entry.completed ? (
        <div className="border-t border-pfg/10 p-4 sm:px-5">
          <button
            type="button"
            onClick={() => overlay.open(<MeetingPanel entry={entry} fingerprint={fingerprint} onClose={overlay.close} />)}
            className="group flex w-full items-center justify-between gap-3 bg-burgundy px-5 py-3.5 font-text text-[15.5px] text-paper transition-colors hover:bg-burgundy-deep"
          >
            Request a meeting
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {fingerprint ? <Expedite entry={entry} fingerprint={fingerprint} days={days} /> : null}
      {entry.updated ? (
        <p className="border-t border-pfg/10 px-4 py-2.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-pfg/40 sm:px-5">
          Last update {formatDate(entry.updated)}
          {days !== null ? ` · ${days === 0 ? "today" : `${days}d ago`}` : ""}
        </p>
      ) : null}
    </li>
  );
}
