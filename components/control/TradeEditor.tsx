"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Eye, EyeOff, Loader2, RotateCcw, X } from "lucide-react";
import { DEAL_STAGES, type DealStage, type PipelineEntry, type PipelineTone } from "@/lib/client-portal";
import { Sheet } from "@/components/portal/ui";

/**
 * Editing one counterparty in the Staff Portal.
 *
 * The client records live in the CLIENT_REGISTRY environment variables and were, until this panel,
 * only changeable by hand. What is typed here is saved as a SHORT LIST OF DIFFERENCES from the
 * registry's own version (see lib/control/trade-edits.ts), so the record itself is never retyped —
 * a large record was corrupted once that way — and "Put back as it was" always has something to go
 * back to. A field emptied is removed rather than set to nothing, so the card loses that line
 * entirely, which is what the client sees.
 *
 * What is NOT here, deliberately: the logo and the supporting documents, which have their own
 * uploads on the card itself; the product specifications, which are set in the registry because they
 * are the one thing a client may hold Ventrion to; and the movement log, which is a record of what
 * happened rather than a field. Product NAMES can be changed here, and a product that keeps its name
 * keeps its specification with it.
 */

const TONES: { value: PipelineTone; label: string }[] = [
  { value: "progress", label: "Moving" },
  { value: "waiting", label: "Awaiting counterparty" },
  { value: "todo", label: "Action needed" },
  { value: "prospective", label: "In discussion" },
  { value: "done", label: "Completed" },
];

const label = "font-mono text-[9.5px] uppercase tracking-[0.18em] text-pfg/55";
const field =
  "w-full min-w-0 rounded-xl border border-pfg/15 bg-pfg/[0.04] px-3 py-2.5 text-[16px] leading-snug text-pfg outline-none transition-colors placeholder:text-pfg/35 focus:border-pfg/45";

function Row({ title, hint, children, wide = false }: { title: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className={label}>{title}</span>
      {hint ? <span className="ml-2 font-sans text-[11px] normal-case tracking-normal text-pfg/40">{hint}</span> : null}
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-pfg/10 px-5 pt-4 sm:px-8">
      <h4 className={label}>{title}</h4>
      <div className="mt-3 grid gap-3.5 pb-1 sm:grid-cols-2">{children}</div>
    </section>
  );
}

/** The form's own state: every field as a string, so an emptied box plainly means "take this line out". */
type Draft = {
  counterparty: string;
  company: string;
  country: string;
  city: string;
  address: string;
  website: string;
  registration: string;
  side: string;
  about: string;
  products: string;
  quantity: string;
  term: string;
  stage: DealStage;
  status: string;
  tone: string;
  detail: string;
  reason: string;
  action: string;
  next: string;
  eta: string;
  updated: string;
  contactName: string;
  contactTitle: string;
  completed: boolean;
  verified: boolean;
};

const text = (value: unknown) => (typeof value === "string" ? value : "");

function draftOf(entry: PipelineEntry): Draft {
  return {
    counterparty: text(entry.counterparty),
    company: text(entry.company),
    country: text(entry.country),
    city: text(entry.city),
    address: text(entry.address),
    website: text(entry.website),
    registration: text(entry.registration),
    side: text(entry.side),
    about: text(entry.about),
    products: (entry.products?.map((p) => p.name) ?? (entry.product ? [entry.product] : [])).join("\n"),
    quantity: text(entry.quantity),
    term: text(entry.term),
    stage: entry.stage,
    status: text(entry.status),
    tone: text(entry.tone),
    detail: text(entry.detail),
    reason: text(entry.reason),
    action: text(entry.action),
    next: text(entry.next),
    eta: text(entry.eta),
    updated: text(entry.updated),
    contactName: text(entry.contact?.name),
    contactTitle: text(entry.contact?.title),
    completed: entry.completed === true,
    verified: entry.verified === true,
  };
}

/**
 * What changed, as fields to set and fields to remove (null). Only differences are sent, so two
 * people editing different lines of the same trade do not overwrite one another's work.
 */
function patchOf(entry: PipelineEntry, draft: Draft): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  const was = draftOf(entry);

  const str = (key: keyof Draft, as = key as string) => {
    const now = String(draft[key]).trim();
    if (now === String(was[key]).trim()) return;
    patch[as] = now ? now : null;
  };

  str("counterparty");
  str("company");
  str("city");
  str("address");
  str("website");
  str("registration");
  str("side");
  str("about");
  str("quantity");
  str("term");
  str("status");
  str("detail");
  str("reason");
  str("action");
  str("eta");
  str("updated");
  str("tone");
  str("next");

  if (draft.country.trim().toUpperCase() !== was.country) patch.country = draft.country.trim() ? draft.country.trim().toUpperCase() : null;
  if (draft.stage !== was.stage) patch.stage = draft.stage;
  if (draft.completed !== was.completed) patch.completed = draft.completed ? true : null;
  if (draft.verified !== was.verified) patch.verified = draft.verified ? true : null;

  if (draft.products.trim() !== was.products.trim()) {
    const names = draft.products
      .split("\n")
      .map((n) => n.trim())
      .filter(Boolean)
      .slice(0, 8);
    // a product that keeps its name keeps its specification; a renamed or new one starts without one
    const specs = new Map((entry.products ?? []).map((p) => [p.name, p.spec]));
    patch.products = names.length ? names.map((name) => (specs.get(name) ? { name, spec: specs.get(name) } : { name })) : null;
    if (!names.length) patch.product = null;
  }

  const name = draft.contactName.trim();
  const title = draft.contactTitle.trim();
  if (name !== was.contactName.trim() || title !== was.contactTitle.trim()) {
    patch.contact = name ? (title ? { name, title } : { name }) : null;
  }

  return patch;
}

export function TradeEditor({
  entry,
  edited,
  onSave,
  onReset,
  onClose,
}: {
  entry: PipelineEntry;
  /** Whether anything is being laid over the registry's own version of this trade. */
  edited: boolean;
  onSave: (patch: Record<string, unknown>) => Promise<string | null>;
  onReset: () => Promise<string | null>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => draftOf(entry));
  const [busy, setBusy] = useState<"save" | "reset" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const patch = useMemo(() => patchOf(entry, draft), [entry, draft]);
  const changes = Object.keys(patch).length;

  /** The slips worth catching before anything is sent; the server checks the whole trade again anyway. */
  const check = (): string | null => {
    const country = draft.country.trim();
    if (country && !/^[A-Za-z]{2}$/.test(country)) return "The country is a two-letter code, such as SA or AE. Leave it empty to take the flag off.";
    for (const [name, value] of [["Expected", draft.eta], ["Last updated", draft.updated]] as const) {
      if (value.trim() && !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return `${name} is a date written 2026-12-31. Leave it empty to take the line out.`;
    }
    if (!draft.status.trim()) return "A trade needs a status: a few words on where the current stage stands.";
    if (!draft.counterparty.trim()) return "A trade needs a short name for the counterparty.";
    return null;
  };

  const save = async () => {
    if (!changes) return onClose();
    const wrong = check();
    if (wrong) return setProblem(wrong);
    setBusy("save");
    setProblem(await onSave(patch));
    setBusy(null);
  };

  const reset = async () => {
    if (!window.confirm("Put this counterparty back exactly as the registry has it? Every change made here is dropped.")) return;
    setBusy("reset");
    setProblem(await onReset());
    setBusy(null);
  };

  return (
    <Sheet label={`Edit ${entry.company ?? entry.counterparty}`} onClose={onClose} wide>
      <div className="flex items-start justify-between gap-4 border-b border-pfg/10 px-5 pb-4 pt-5 sm:px-8">
        <div className="min-w-0">
          <p className={label}>
            Counterparty{entry.ref ? <span className="text-pfg/80"> · {entry.ref}</span> : null}
            {edited ? <span className="text-pgold"> · edited here</span> : null}
          </p>
          <h3 className="mt-2 truncate font-sans text-[1.5rem] leading-[1.1] sm:text-[1.8rem]">{entry.company ?? entry.counterparty}</h3>
          <p className="mt-1.5 text-[13px] text-pfg/60">
            {entry.hidden ? "Hidden from the client's portal." : "The client sees this in their portal."} An empty box takes that line out altogether.
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close without saving" className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center text-pfg/60 hover:text-pfg">
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="pb-4">
        <Group title="Where it stands">
          <Row title="Stage">
            <select value={draft.stage} onChange={(e) => set("stage", e.target.value as DealStage)} className={field}>
              {DEAL_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Row>
          <Row title="How it reads">
            <select value={draft.tone} onChange={(e) => set("tone", e.target.value)} className={field}>
              <option value="">Not set</option>
              {TONES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </Row>
          <Row title="Status" hint="a few words" wide>
            <input value={draft.status} onChange={(e) => set("status", e.target.value)} placeholder="Submitted · in review" className={field} />
          </Row>
          <Row title="What is happening" wide>
            <textarea value={draft.detail} onChange={(e) => set("detail", e.target.value)} rows={2} placeholder="In a sentence, for the client" className={field} />
          </Row>
          <Row title="Why it is pending" wide>
            <textarea value={draft.reason} onChange={(e) => set("reason", e.target.value)} rows={2} placeholder="The client opens this one himself" className={field} />
          </Row>
          <Row title="Action needed" wide>
            <input value={draft.action} onChange={(e) => set("action", e.target.value)} placeholder="Something the client must do" className={field} />
          </Row>
          <Row title="Stage expected next" hint="when it is not the following one">
            <select value={draft.next} onChange={(e) => set("next", e.target.value)} className={field}>
              <option value="">The following one</option>
              {DEAL_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Row>
          <Row title="Expected" hint="as 2026-12-31">
            <input value={draft.eta} onChange={(e) => set("eta", e.target.value)} placeholder="YYYY-MM-DD" inputMode="numeric" className={field} />
          </Row>
          <Row title="Last updated" hint="as 2026-12-31">
            <input value={draft.updated} onChange={(e) => set("updated", e.target.value)} placeholder="YYYY-MM-DD" inputMode="numeric" className={field} />
          </Row>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 self-end pb-1">
            <label className="flex items-center gap-2 text-[14px] text-pfg">
              <input type="checkbox" checked={draft.completed} onChange={(e) => set("completed", e.target.checked)} className="h-4 w-4 accent-[#b52336]" /> Completed
            </label>
            <label className="flex items-center gap-2 text-[14px] text-pfg">
              <input type="checkbox" checked={draft.verified} onChange={(e) => set("verified", e.target.checked)} className="h-4 w-4 accent-[#b52336]" /> Verified
            </label>
          </div>
        </Group>

        <Group title="The trade">
          <Row title="Products" hint="one per line" wide>
            <textarea value={draft.products} onChange={(e) => set("products", e.target.value)} rows={2} placeholder="Sulphur" className={field} />
          </Row>
          <Row title="Quantity">
            <input value={draft.quantity} onChange={(e) => set("quantity", e.target.value)} placeholder="50,000 MT" className={field} />
          </Row>
          <Row title="Term">
            <input value={draft.term} onChange={(e) => set("term", e.target.value)} placeholder="12-month contract" className={field} />
          </Row>
        </Group>

        <Group title="The counterparty">
          <Row title="Short name">
            <input value={draft.counterparty} onChange={(e) => set("counterparty", e.target.value)} placeholder="How they are referred to" className={field} />
          </Row>
          <Row title="Legal name" hint="shown as the title">
            <input value={draft.company} onChange={(e) => set("company", e.target.value)} placeholder="Their registered name" className={field} />
          </Row>
          <Row title="Country" hint="two letters, e.g. SA">
            <input
              value={draft.country}
              onChange={(e) => set("country", e.target.value.toUpperCase().slice(0, 2))}
              placeholder="SA"
              maxLength={2}
              className={`${field} uppercase`}
            />
          </Row>
          <Row title="City">
            <input value={draft.city} onChange={(e) => set("city", e.target.value)} placeholder="Dammam" className={field} />
          </Row>
          <Row title="Headquarters" hint="shown instead of the city" wide>
            <input value={draft.address} onChange={(e) => set("address", e.target.value)} placeholder="The full address" className={field} />
          </Row>
          <Row title="Website">
            <input value={draft.website} onChange={(e) => set("website", e.target.value)} placeholder="example.com" className={field} />
          </Row>
          <Row title="Registration">
            <input value={draft.registration} onChange={(e) => set("registration", e.target.value)} placeholder="Company number" className={field} />
          </Row>
          <Row title="Their side" hint="Seller, Buyer">
            <input value={draft.side} onChange={(e) => set("side", e.target.value)} placeholder="Seller" className={field} />
          </Row>
          <Row title="About them" wide>
            <textarea value={draft.about} onChange={(e) => set("about", e.target.value)} rows={2} placeholder="A short paragraph for the file" className={field} />
          </Row>
          <Row title="Contact">
            <input value={draft.contactName} onChange={(e) => set("contactName", e.target.value)} placeholder="Name" className={field} />
          </Row>
          <Row title="Their title">
            <input value={draft.contactTitle} onChange={(e) => set("contactTitle", e.target.value)} placeholder="Head of Trading" className={field} />
          </Row>
        </Group>
      </div>

      {problem ? (
        <p role="alert" className="mx-5 mb-3 border-l-2 border-pred bg-pred/[0.07] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-pfg sm:mx-8">
          {problem}
        </p>
      ) : null}

      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-pfg/10 bg-pbg px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={() => void save()}
          disabled={busy !== null}
          className="flex items-center gap-2 bg-burgundy px-5 py-3 font-text text-[15px] text-paper transition-colors hover:bg-burgundy-deep disabled:opacity-60"
        >
          {busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.8} /> : null}
          {changes ? `Save ${changes} change${changes === 1 ? "" : "s"}` : "Nothing to save"}
        </button>
        <button type="button" onClick={onClose} disabled={busy !== null} className="px-2 py-3 text-[14px] text-pfg/70 hover:text-pfg disabled:opacity-60">
          Cancel
        </button>
        {edited ? (
          <button
            type="button"
            onClick={() => void reset()}
            disabled={busy !== null}
            className="ml-auto flex items-center gap-1.5 rounded-full border border-pfg/20 px-3 py-2 text-[13px] text-pfg/75 hover:border-pfg/50 hover:text-pfg disabled:opacity-60"
          >
            {busy === "reset" ? <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.8} /> : <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />}
            Put back as it was
          </button>
        ) : null}
      </div>
    </Sheet>
  );
}

/** The show / hide switch, on the card itself as well as in the panel's header. */
export function HiddenToggle({ hidden, busy, onToggle }: { hidden: boolean; busy: boolean; onToggle: () => void }) {
  const Icon = busy ? Loader2 : hidden ? EyeOff : Eye;
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={busy}
      aria-pressed={hidden}
      title={hidden ? "Hidden from the client. Show it again." : "The client sees this. Hide it."}
      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors disabled:opacity-60 ${
        hidden ? "border-pgold/50 bg-pgold/10 text-pgold" : "border-pfg/20 text-pfg/70 hover:border-pfg/50 hover:text-pfg"
      }`}
    >
      <Icon className={`h-3 w-3 ${busy ? "animate-spin" : ""}`} strokeWidth={1.8} aria-hidden="true" />
      {hidden ? "Hidden" : "Shown"}
    </button>
  );
}
