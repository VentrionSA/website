"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CalendarCheck, History, Loader2, LogOut, Plus, RotateCcw, Search, Timer, Upload, X } from "lucide-react";
import { LogoWordmark } from "@/components/brand/Logo";
import type { ClientRecord, DocStage, PipelineEntry } from "@/lib/client-portal";
import { TIERS, TIER_COPY, blankProfile, priorityOf, type Profile, type Tier } from "@/lib/control/profiles";
import type { LoginRecord, Notice } from "@/lib/portal-server";
import { Dashboard, SHOW_ALL_EVENT } from "@/components/portal/Dashboard";
import type { StaffTools } from "@/components/portal/TradeCard";
import { Flag, OrgMark, OverlayHost, ThemeToggle, countryName, themeClass, useOverlay, usePortalTheme } from "@/components/portal/ui";
import { ProfileCard, type Change } from "./ProfileCard";
import { HiddenToggle, TradeEditor } from "./TradeEditor";
import { ReportDialog } from "./ReportDialog";
import { TZ, formatWhen, newId } from "./format";

/**
 * The Staff Portal, in the client portal's own layout (and its light and dark modes).
 *
 * - Top right: notifications from clients (meeting and expedite requests), a search across
 *   every client, counterparty and person on record, the light / dark switch and sign-out.
 * - Clients: each client's dashboard exactly as they see it, with staff tools on every trade:
 *   who Ventrion knows there (never shown to the client), the client's requests, and uploads
 *   for the supporting documents and logos. Their first-visit welcome can be shown again.
 * - Login history: which clients opened the portal, when, from where and on what device.
 * - Profiles: Active, Prospective and On the radar, each ordered by priority, with the events
 *   log, notes and the report to the authorities.
 *
 * Profiles arrive from the server (CONTROL_DATA) only after sign-in. Changes made here are
 * kept on this device; when the records change on the server, the server's version is taken
 * and this device's own events and notes are kept alongside it.
 */

const STORE = "ventrion.staff.v1";
const SEEN = "ventrion.staff.noticesSeen";

type Stored = { version: string; profiles: Profile[]; removed: string[] };
type StaffClient = { key: string; record: ClientRecord; edited?: string[] };

function readStore(): Stored | null {
  try {
    const raw = window.localStorage.getItem(STORE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Stored;
    return Array.isArray(parsed.profiles) ? { version: parsed.version ?? "", profiles: parsed.profiles, removed: parsed.removed ?? [] } : null;
  } catch {
    return null;
  }
}

function merge(seed: Profile[], stored: Stored | null, version: string): Profile[] {
  if (!stored) return seed;
  const removed = new Set(stored.removed);
  if (stored.version === version) {
    const have = new Set(stored.profiles.map((p) => p.id));
    return [...stored.profiles, ...seed.filter((p) => !have.has(p.id) && !removed.has(p.id))];
  }
  const local = new Map(stored.profiles.map((p) => [p.id, p]));
  const fromServer = seed
    .filter((p) => !removed.has(p.id))
    .map((p) => {
      const mine = local.get(p.id);
      if (!mine) return p;
      const ids = new Set(p.events.map((e) => e.id));
      return { ...p, events: [...p.events, ...mine.events.filter((e) => !ids.has(e.id))], notes: mine.notes || p.notes, manual: mine.manual, reports: mine.reports.length ? mine.reports : p.reports };
    });
  const serverIds = new Set(seed.map((p) => p.id));
  return [...fromServer, ...stored.profiles.filter((p) => !serverIds.has(p.id))];
}

const norm = (s?: string) => (s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

function profileForTrade(profiles: Profile[], entry: PipelineEntry) {
  return (
    profiles.find((p) => p.ref && p.ref === entry.ref) ??
    profiles.find((p) => [entry.company, entry.counterparty].some((n) => n && norm(p.name) === norm(n))) ??
    profiles.find((p) => p.kind === "company" && norm(entry.counterparty).length > 3 && norm(p.name).includes(norm(entry.counterparty)))
  );
}

/** Scrolls to an element and makes it glow for a moment (first showing every trade, if a filter hides it). */
function reveal(id: string) {
  const target = document.getElementById(id);
  if (target?.closest("[hidden]")) target.dispatchEvent(new CustomEvent(SHOW_ALL_EVENT, { bubbles: true }));
  window.setTimeout(() => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.classList.remove("search-flash");
    void el.offsetWidth;
    el.classList.add("search-flash");
  }, 60);
}

/* ── notifications ─────────────────────────────────────────────────────────── */

function NoticeBell({ notices, clients }: { notices: Notice[]; clients: Map<string, ClientRecord> }) {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      setSeen(window.localStorage.getItem(SEEN) ?? "");
    } catch {
      setSeen("");
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const away = (event: MouseEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    const esc = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const unread = seen === null ? 0 : notices.filter((n) => n.at > seen).length;

  const toggle = () => {
    setOpen((o) => !o);
    const now = new Date().toISOString();
    try {
      window.localStorage.setItem(SEEN, now);
    } catch {
      /* counts reset next visit */
    }
    window.setTimeout(() => setSeen(now), 1500);
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={unread ? `Notifications: ${unread} new` : "Notifications"}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-pfg/80 transition-colors hover:bg-pfg/10 hover:text-pfg"
      >
        <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
        {unread ? (
          <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-semibold leading-none text-paper tabular-nums">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="fixed inset-x-3 top-[3.6rem] z-50 max-h-[75vh] overflow-y-auto border border-pfg/15 bg-pbg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-[25rem]" data-lenis-prevent>
          <p className="sticky top-0 border-b border-pfg/10 bg-pbg px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pfg/60">Notifications from clients</p>
          {notices.length ? (
            <ul>
              {notices.map((n) => {
                const client = clients.get(n.key);
                const isNew = seen !== null && n.at > seen;
                return (
                  <li key={n.id} className="border-b border-pfg/10 last:border-b-0">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        reveal(n.ref ? `trade-${n.key}-${n.ref}` : `client-${n.key}`);
                      }}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-pfg/[0.05]"
                    >
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${n.kind === "meeting" ? "bg-burgundy/15 text-pred" : "bg-pgold/15 text-pgold"}`}>
                        {n.kind === "meeting" ? <CalendarCheck className="h-4 w-4" strokeWidth={1.75} /> : <Timer className="h-4 w-4" strokeWidth={1.75} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] leading-snug text-pfg">
                          <strong className="font-semibold">{client?.name ?? "A client"}</strong>{" "}
                          {n.kind === "meeting" ? "requests a meeting with" : "asks to expedite"} <strong className="font-semibold">{n.counterparty ?? n.ref}</strong>
                          {n.kind === "expedite" && n.days ? <span className="text-pfg/65"> (idle {n.days} days)</span> : null}
                        </span>
                        <span className="mt-1 flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-pfg/45">
                          {formatWhen(n.at)}
                          {n.ref ? <span>· {n.ref}</span> : null}
                          {isNew ? <span className="rounded-full bg-burgundy px-1.5 py-px text-[9px] uppercase tracking-[0.14em] text-paper">New</span> : null}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-6 text-[14px] text-pfg/55">No requests yet. When a client asks for a meeting or a follow-up, it appears here.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}

/* ── search ────────────────────────────────────────────────────────────────── */

type Hit = { id: string; label: string; sub: string; kind: string; words: string; go: () => void };

function SearchResults({ hits, query, onPick }: { hits: Hit[]; query: string; onPick: () => void }) {
  const q = query.trim().toLowerCase();
  const found = q ? hits.filter((h) => h.words.includes(q)).slice(0, 14) : [];
  if (!q) return null;
  return (
    <div className="absolute inset-x-0 top-full z-40 mt-2 max-h-[70vh] overflow-y-auto border border-pfg/15 bg-pbg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]" data-lenis-prevent>
      {found.length ? (
        <ul>
          {found.map((h) => (
            <li key={h.id} className="border-b border-pfg/10 last:border-b-0">
              <button
                type="button"
                onClick={() => {
                  onPick();
                  h.go();
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-pfg/[0.05]"
              >
                <span className="w-[5.5rem] shrink-0 font-mono text-[9px] uppercase tracking-[0.16em] text-pfg/45">{h.kind}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[14px] text-pfg">{h.label}</span>
                  {h.sub ? <span className="block truncate text-[12px] text-pfg/55">{h.sub}</span> : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-4 text-[14px] text-pfg/55">Nothing matches “{query.trim()}”.</p>
      )}
    </div>
  );
}

/* ── one client ────────────────────────────────────────────────────────────── */

function ClientBlock({
  client,
  profiles,
  notices,
  lastLogin,
  welcomed,
  canEdit,
}: {
  client: StaffClient;
  profiles: Profile[];
  notices: Notice[];
  lastLogin?: LoginRecord;
  welcomed?: string;
  /** Editing a counterparty needs the shared store, which is where the edits are kept. */
  canEdit: boolean;
}) {
  const [welcome, setWelcome] = useState(welcomed);
  const [record, setRecord] = useState(client.record);
  const [busy, setBusy] = useState(false);
  /** Trades with Staff Portal edits laid over them, so the editor can offer to put one back. */
  const [edited, setEdited] = useState<Record<string, boolean>>(() => Object.fromEntries((client.edited ?? []).map((ref) => [ref, true])));
  /** The trade whose show / hide is being saved. */
  const [hiding, setHiding] = useState<string | null>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  const overlay = useOverlay();
  const key = client.key;

  /**
   * Saves one counterparty's edits and puts the answer straight into this client's record, so the
   * card changes under the hand. A patch of null drops every edit and brings the registry's own
   * version back. The answer carries the trade as it will now be seen, so nothing is guessed here.
   */
  const saveTrade = useCallback(
    async (ref: string, patch: Record<string, unknown> | null): Promise<string | null> => {
      try {
        const res = await fetch("/api/control/trade", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch === null ? { key, ref, reset: true } : { key, ref, patch }),
        });
        const data = (await res.json()) as { status: string; reason?: string; entry?: PipelineEntry; edited?: boolean };
        if (data.status === "ok" && data.entry) {
          const saved = data.entry;
          // the trade is REPLACED rather than merged: a field the edit took out has no key in the answer,
          // and spreading one object over another would quietly keep the old value. The two fields the
          // server shapes in — the supporting documents and the stored logo — are carried across by hand.
          setRecord((r) => ({
            ...r,
            pipeline: r.pipeline?.map((e) => (e.ref === ref ? { ...saved, documents: e.documents, logo: e.logo } : e)),
          }));
          setEdited((e) => ({ ...e, [ref]: data.edited === true }));
          return null;
        }
        if (data.status === "rejected") return data.reason ?? "That change does not fit the record.";
        if (data.status === "unavailable") return "Shared storage is not connected, so the change cannot be saved.";
        if (data.status === "denied") return "Your session has expired. Please sign in again.";
        return "The change could not be saved.";
      } catch {
        return "The change could not be saved. Check the connection and try again.";
      }
    },
    [key],
  );

  const staffFor = useCallback(
    (ref: string): StaffTools => {
      const entry = record.pipeline?.find((e) => e.ref === ref);
      const profile = entry ? profileForTrade(profiles, entry) : undefined;
      const setHidden = async (hidden: boolean) => {
        setHiding(ref);
        const problem = await saveTrade(ref, { hidden: hidden ? true : null });
        setHiding(null);
        if (problem) window.alert(problem);
      };
      return {
        known: profile?.known,
        requests: notices.filter((n) => n.key === key && n.ref === ref).map((n) => ({ at: n.at, kind: n.kind })),
        edit: entry && canEdit
          ? () =>
              overlay.open(
                <TradeEditor
                  entry={entry}
                  edited={edited[ref] === true}
                  onSave={async (patch) => {
                    const problem = await saveTrade(ref, patch);
                    if (!problem) overlay.close();
                    return problem;
                  }}
                  onReset={async () => {
                    const problem = await saveTrade(ref, null);
                    if (!problem) overlay.close();
                    return problem;
                  }}
                  onClose={overlay.close}
                />,
              )
          : undefined,
        hiddenToggle: entry && canEdit ? <HiddenToggle hidden={entry.hidden === true} busy={hiding === ref} onToggle={() => void setHidden(!entry.hidden)} /> : undefined,
        uploadDoc: async (r: string, stage: DocStage, file: File) => {
          const form = new FormData();
          form.set("key", key);
          form.set("ref", r);
          form.set("stage", stage);
          form.set("file", file);
          try {
            const res = await fetch("/api/control/portal-docs", { method: "POST", body: form });
            const data = (await res.json()) as { status: string; date?: string };
            if (data.status === "ok") return data.date ?? new Date().toISOString().slice(0, 10);
            window.alert(data.status === "too-large" ? "That file is larger than 25 MB." : data.status === "unavailable" ? "Document storage is not connected." : "The document could not be uploaded.");
          } catch {
            window.alert("The document could not be uploaded. Check the connection and try again.");
          }
          return null;
        },
        removeDoc: async (r: string, stage: DocStage) => {
          try {
            const res = await fetch(`/api/control/portal-docs?key=${key}&ref=${encodeURIComponent(r)}&stage=${stage}`, { method: "DELETE" });
            return res.ok;
          } catch {
            return false;
          }
        },
        uploadLogo: async (r: string, file: File) => {
          const form = new FormData();
          form.set("key", key);
          form.set("ref", r);
          form.set("file", file);
          try {
            const res = await fetch("/api/control/portal-logos", { method: "POST", body: form });
            const data = (await res.json()) as { status: string; logo?: string };
            if (data.status === "ok" && data.logo) return data.logo;
            window.alert(data.status === "too-large" ? "Logos can be up to 400 KB." : data.status === "not-an-image" ? "Please choose a PNG, JPEG, WebP or SVG image." : "The logo could not be uploaded.");
          } catch {
            window.alert("The logo could not be uploaded.");
          }
          return null;
        },
      };
    },
    [canEdit, edited, hiding, key, notices, overlay, profiles, record.pipeline, saveTrade],
  );

  const showWelcomeAgain = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/control/welcome?key=${key}`, { method: "DELETE" });
      if (res.ok) setWelcome(undefined);
    } finally {
      setBusy(false);
    }
  };

  const uploadClientLogo = async (file: File | undefined) => {
    if (!file) return;
    const form = new FormData();
    form.set("key", key);
    form.set("file", file);
    try {
      const res = await fetch("/api/control/portal-logos", { method: "POST", body: form });
      const data = (await res.json()) as { status: string; logo?: string };
      if (data.status === "ok" && data.logo) setRecord((r) => ({ ...r, logo: data.logo }));
      else window.alert(data.status === "too-large" ? "Logos can be up to 400 KB." : "The logo could not be uploaded.");
    } catch {
      window.alert("The logo could not be uploaded.");
    }
  };

  return (
    <article id={`client-${key}`} className="search-target scroll-mt-24 border border-pfg/12 bg-pcard p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-pfg/10 pb-4 font-mono text-[10px] uppercase tracking-[0.14em] text-pfg/55">
        <span className="text-pfg/80">Client</span>
        <span>
          Last visit{" "}
          <span className="text-pfg/80">{lastLogin ? `${formatWhen(lastLogin.at)}${lastLogin.city ? ` · ${lastLogin.city}` : ""}` : "not yet"}</span>
        </span>
        <span>
          Welcome <span className="text-pfg/80">{welcome ? `shown ${formatWhen(welcome)}` : "not shown yet"}</span>
        </span>
        <span className="ml-auto flex items-center gap-2">
          {welcome ? (
            <button type="button" onClick={showWelcomeAgain} disabled={busy} className="rounded-full border border-pfg/20 px-2.5 py-1 normal-case tracking-normal text-pfg/80 hover:border-pfg/50 disabled:opacity-50">
              {busy ? "…" : "Show welcome again"}
            </button>
          ) : null}
          <button type="button" onClick={() => logoInput.current?.click()} className="flex items-center gap-1.5 rounded-full border border-pfg/20 px-2.5 py-1 normal-case tracking-normal text-pfg/80 hover:border-pfg/50">
            <Upload className="h-3 w-3" strokeWidth={2} /> Logo
          </button>
          <input
            ref={logoInput}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => {
              void uploadClientLogo(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </span>
      </div>
      <Dashboard record={record} clientKey={key} staffFor={staffFor} />
    </article>
  );
}

/* ── the console ───────────────────────────────────────────────────────────── */

export function ControlConsole({
  seed,
  version,
  problem,
  operator,
  now: serverNow,
  clients = [],
  notices = [],
  logins = [],
  welcomed = {},
  storeReady = false,
}: {
  seed: Profile[];
  version: string;
  problem?: string;
  operator: string;
  defaults?: { passphrase: boolean; secret: boolean };
  now: number;
  clients?: StaffClient[];
  notices?: Notice[];
  logins?: LoginRecord[];
  welcomed?: Record<string, string>;
  storeReady?: boolean;
}) {
  const router = useRouter();
  const [theme, toggleTheme] = usePortalTheme();
  const [profiles, setProfiles] = useState<Profile[]>(seed);
  const [removed, setRemoved] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tier>("active");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reporting, setReporting] = useState<string | null>(null);
  const [adding, setAdding] = useState("");
  const [now, setNow] = useState(serverNow);
  const [clock, setClock] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [allLogins, setAllLogins] = useState(false);

  useEffect(() => {
    const stored = readStore();
    setProfiles(merge(seed, stored, version));
    setRemoved(stored?.removed ?? []);
    setLoaded(true);
  }, [seed, version]);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORE, JSON.stringify({ version, profiles, removed } satisfies Stored));
    } catch {
      /* storage full or blocked: changes last for this visit only */
    }
  }, [profiles, removed, version, loaded]);

  // the time in Riyadh, and "now" for the priorities
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => {
      setClock(fmt.format(new Date()));
      setNow(Date.now());
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const clientMap = useMemo(() => new Map(clients.map((c) => [c.key, c.record])), [clients]);
  const lastLoginOf = useMemo(() => {
    const map = new Map<string, LoginRecord>();
    for (const l of logins) if (!map.has(l.key)) map.set(l.key, l);
    return map;
  }, [logins]);

  const ranked = useMemo(() => {
    const withPriority = profiles.map((profile) => ({ profile, priority: priorityOf(profile, now) }));
    withPriority.sort((a, b) => b.priority.score - a.priority.score || a.profile.name.localeCompare(b.profile.name));
    return withPriority;
  }, [profiles, now]);

  const counts = useMemo(() => Object.fromEntries(TIERS.map((t) => [t, profiles.filter((p) => p.tier === t).length])) as Record<Tier, number>, [profiles]);
  const shown = ranked.filter((r) => r.profile.tier === tab);
  const reportingProfile = profiles.find((p) => p.id === reporting) ?? null;

  const apply = useCallback(({ profile, event }: Change) => {
    const next = event ? { ...profile, events: [...profile.events, { id: newId("e"), at: new Date().toISOString(), ...event }] } : profile;
    setProfiles((all) => all.map((p) => (p.id === next.id ? next : p)));
  }, []);

  // everything a search can find: clients, counterparties, the people at them, and every profile
  const hits = useMemo<Hit[]>(() => {
    const list: Hit[] = [];
    for (const c of clients) {
      const name = c.record.name ?? "Client";
      list.push({ id: `c-${c.key}`, label: name, sub: "Client", kind: "Client", words: `${name} client`.toLowerCase(), go: () => reveal(`client-${c.key}`) });
      for (const e of c.record.pipeline ?? []) {
        const title = e.company ?? e.counterparty;
        const products = (e.products ?? []).map((p) => p.name).join(" ");
        const where = [e.city, countryName(e.country)].filter(Boolean).join(", ");
        list.push({
          id: `t-${c.key}-${e.ref}`,
          label: title,
          sub: [e.ref, where, `for ${name}`].filter(Boolean).join(" · "),
          kind: "Counterparty",
          words: [title, e.counterparty, e.ref, where, products, name, e.contact?.name, e.contact?.title].filter(Boolean).join(" ").toLowerCase(),
          go: () => reveal(`trade-${c.key}-${e.ref}`),
        });
        if (e.contact?.name) {
          list.push({
            id: `p-${c.key}-${e.ref}`,
            label: e.contact.name,
            sub: [e.contact.title, title].filter(Boolean).join(" · "),
            kind: "Person",
            words: `${e.contact.name} ${e.contact.title ?? ""} ${title}`.toLowerCase(),
            go: () => reveal(`trade-${c.key}-${e.ref}`),
          });
        }
      }
    }
    for (const p of profiles) {
      const open = () => {
        setTab(p.tier);
        setOpenId(p.id);
        reveal(`profile-${p.id}`);
      };
      list.push({
        id: `pr-${p.id}`,
        label: p.name,
        sub: [TIER_COPY[p.tier].label, p.role, p.market].filter(Boolean).join(" · "),
        kind: "Profile",
        words: [p.name, p.role, p.market, p.trackedBy, p.introducedBy.name, ...p.known.map((k) => `${k.name} ${k.role ?? ""}`)].filter(Boolean).join(" ").toLowerCase(),
        go: open,
      });
      for (const k of p.known) {
        list.push({ id: `k-${p.id}-${k.name}`, label: k.name, sub: [k.role, `known at ${p.name}`].filter(Boolean).join(" · "), kind: "Person", words: `${k.name} ${k.role ?? ""} ${p.name}`.toLowerCase(), go: open });
      }
      if (p.introducedBy.name) {
        list.push({ id: `i-${p.id}`, label: p.introducedBy.name, sub: `Brought the connection to ${p.name}`, kind: "Person", words: `${p.introducedBy.name} ${p.name}`.toLowerCase(), go: open });
      }
    }
    return list;
  }, [clients, profiles]);

  const add = (event: React.FormEvent) => {
    event.preventDefault();
    const name = adding.trim();
    if (!name) return;
    const profile = blankProfile(newId("p"), name, tab);
    profile.events.push({ id: newId("e"), at: new Date().toISOString(), text: `Added to ${TIER_COPY[tab].label}.`, outcome: "neutral" });
    setProfiles((all) => [profile, ...all]);
    setOpenId(profile.id);
    setAdding("");
  };

  const reset = () => {
    if (!window.confirm("Discard every change made on this device and reload the records from the server?")) return;
    try {
      window.localStorage.removeItem(STORE);
    } catch {
      /* nothing stored */
    }
    setProfiles(seed);
    setRemoved([]);
  };

  const signOut = async () => {
    setLeaving(true);
    try {
      await fetch("/api/control/session", { method: "DELETE" });
    } finally {
      router.refresh();
    }
  };

  const searchBox = (
    <div className="relative w-full">
      <label className="flex h-10 items-center gap-2 rounded-full border border-pfg/15 bg-pfg/[0.05] px-3.5 focus-within:border-pfg/40">
        <Search className="h-4 w-4 shrink-0 text-pfg/50" strokeWidth={1.75} aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && (setQuery(""), setSearchOpen(false))}
          placeholder="Search clients, counterparties, people"
          aria-label="Search clients, counterparties and people"
          className="h-full w-full min-w-0 bg-transparent text-[15px] text-pfg outline-none placeholder:text-pfg/40"
        />
        {query ? (
          <button type="button" onClick={() => setQuery("")} aria-label="Clear the search" className="text-pfg/50 hover:text-pfg">
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        ) : null}
      </label>
      <SearchResults
        hits={hits}
        query={query}
        onPick={() => {
          setQuery("");
          setSearchOpen(false);
        }}
      />
    </div>
  );

  const loginsShown = allLogins ? logins : logins.slice(0, 12);

  return (
    <main id="main" className={`min-h-[100svh] overflow-x-clip bg-pbg text-pfg transition-colors duration-500 ${themeClass(theme)}`}>
      <OverlayHost>
        <header className="sticky top-0 z-30 border-b border-pfg/10 bg-pbg/92 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[72rem] items-center gap-3 px-4 sm:h-16 sm:px-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/ventrion-admin-180.png" alt="" width={36} height={36} className="h-9 w-9 shrink-0" />
            <div className="min-w-0">
              <LogoWordmark className="h-[11px] w-auto text-pfg" />
              <p className="mt-1 font-sans text-[9.5px] font-semibold uppercase tracking-[0.3em] text-pmint">Staff Portal</p>
            </div>
            <div className="mx-4 hidden max-w-[26rem] flex-1 md:block">{searchBox}</div>
            <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setSearchOpen((o) => !o)}
                aria-label="Search"
                aria-expanded={searchOpen}
                className="flex h-9 w-9 items-center justify-center rounded-full text-pfg/80 hover:bg-pfg/10 md:hidden"
              >
                <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </button>
              <NoticeBell notices={notices} clients={clientMap} />
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
              <span className="hidden font-mono text-[11px] tracking-[0.08em] text-pfg/55 lg:inline">Riyadh {clock}</span>
              <span className="hidden rounded-full border border-pmint/30 px-2.5 py-1 font-mono text-[10.5px] tracking-[0.12em] text-pmint sm:inline">{operator}</span>
              <button
                type="button"
                onClick={signOut}
                disabled={leaving}
                aria-label="Sign out"
                className="flex h-9 w-9 items-center justify-center rounded-full text-pfg/75 transition-colors hover:bg-pfg/10 hover:text-pfg"
              >
                {leaving ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} /> : <LogOut className="h-4 w-4" strokeWidth={1.75} />}
              </button>
            </div>
          </div>
          {searchOpen ? <div className="border-t border-pfg/10 px-4 py-3 md:hidden">{searchBox}</div> : null}
        </header>

        <div className="mx-auto w-full max-w-[72rem] px-4 pb-20 pt-6 sm:px-6 sm:pt-8">
          {problem ? <p className="mb-5 border border-pgold/35 bg-pgold/[0.08] px-4 py-3 text-[13.5px] text-pgold">{problem}</p> : null}
          {!storeReady ? (
            <p className="mb-5 border border-pgold/35 bg-pgold/[0.08] px-4 py-3 text-[13.5px] text-pgold">
              Storage is not connected, so login history, requests, uploads and counterparty edits are unavailable.
            </p>
          ) : null}

          {/* clients, as they see their portal */}
          <section aria-labelledby="clients-title">
            <div className="flex items-end justify-between gap-4">
              <h2 id="clients-title" className="font-serif text-[2rem] leading-none sm:text-[2.4rem]">
                Clients
              </h2>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-pfg/50">As they see their portal</p>
            </div>
            <div className="mt-5 space-y-5">
              {clients.length ? (
                clients.map((c) => (
                  <ClientBlock key={c.key} client={c} profiles={profiles} notices={notices} lastLogin={lastLoginOf.get(c.key)} welcomed={welcomed[c.key]} canEdit={storeReady} />
                ))
              ) : (
                <p className="border border-dashed border-pfg/20 px-5 py-8 text-center text-[14px] text-pfg/55">No clients in the registry yet.</p>
              )}
            </div>
          </section>

          {/* login history */}
          <section aria-labelledby="logins-title" className="mt-14" id="logins">
            <div className="flex items-end justify-between gap-4">
              <h2 id="logins-title" className="flex items-center gap-3 font-serif text-[2rem] leading-none sm:text-[2.4rem]">
                <History className="h-6 w-6 text-pfg/60" strokeWidth={1.5} aria-hidden="true" /> Login history
              </h2>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-pfg/50">Riyadh time</p>
            </div>
            {logins.length ? (
              <>
                <ul className="mt-5 border border-pfg/12">
                  {loginsShown.map((l, i) => {
                    const client = clientMap.get(l.key);
                    return (
                      <li key={`${l.at}-${i}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-pfg/10 px-4 py-3 last:border-b-0">
                        <OrgMark name={client?.name ?? "?"} logo={client?.logo} size={30} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14.5px] text-pfg">
                            {client?.name ?? "A client no longer in the registry"}
                            <span className="ml-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-pfg/45">{l.kind === "sign-in" ? "Signed in" : "Returned"}</span>
                          </span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[12.5px] text-pfg/60">
                            <span>{formatWhen(l.at)}</span>
                            {l.country ? (
                              <span className="inline-flex items-center gap-1.5">
                                <Flag code={l.country} />
                                {[l.city, countryName(l.country)].filter(Boolean).join(", ")}
                              </span>
                            ) : null}
                            {l.device ? <span>{l.device}</span> : null}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {logins.length > 12 ? (
                  <button type="button" onClick={() => setAllLogins((a) => !a)} className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.16em] text-pfg/60 hover:text-pfg">
                    {allLogins ? "Show fewer" : `Show all ${logins.length}`}
                  </button>
                ) : null}
              </>
            ) : (
              <p className="mt-5 border border-dashed border-pfg/20 px-5 py-8 text-center text-[14px] text-pfg/55">
                {storeReady ? "No client has signed in yet. Each visit will appear here." : "Login history needs storage to be connected."}
              </p>
            )}
          </section>

          {/* profiles */}
          <section aria-labelledby="profiles-title" className="mt-14" id="profiles">
            <div className="flex items-end justify-between gap-4">
              <h2 id="profiles-title" className="font-serif text-[2rem] leading-none sm:text-[2.4rem]">
                Profiles
              </h2>
              <button type="button" onClick={reset} className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-pfg/50 hover:text-pfg">
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} /> Reload from server
              </button>
            </div>

            <div role="tablist" aria-label="Lists" className="mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-pfg/[0.07] p-1">
              {TIERS.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => {
                    setTab(t);
                    setOpenId(null);
                  }}
                  className={`min-w-0 rounded-xl px-2 py-2.5 text-[13px] font-medium transition-colors sm:text-[14px] ${tab === t ? "bg-pfg/15 text-pfg shadow-sm" : "text-pfg/60"}`}
                >
                  <span className="sm:hidden">{TIER_COPY[t].short}</span>
                  <span className="hidden sm:inline">{TIER_COPY[t].label}</span>
                  <span className="ml-1.5 tabular-nums text-pfg/45">{counts[t]}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-pfg/65">{TIER_COPY[tab].hint}</p>

            <form onSubmit={add} className="mt-4 flex gap-2">
              <input
                value={adding}
                onChange={(e) => setAdding(e.target.value)}
                placeholder={tab === "active" ? "Add a company" : tab === "prospective" ? "Add a person you have met" : "Add a name to keep in mind"}
                aria-label="Name"
                className="h-12 w-full min-w-0 rounded-xl border border-pfg/15 bg-pfg/[0.04] px-4 text-[16px] text-pfg outline-none placeholder:text-pfg/40 focus:border-pfg/45"
              />
              <button type="submit" className="flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-pfg px-4 text-[14px] font-medium text-pbg">
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" /> Add
              </button>
            </form>

            <ul className="mt-4 space-y-3">
              {shown.map(({ profile, priority }) => (
                <ProfileCard
                    key={profile.id}
                    anchorId={`profile-${profile.id}`}
                    profile={profile}
                    priority={priority}
                    open={openId === profile.id}
                    onToggle={() => setOpenId((id) => (id === profile.id ? null : profile.id))}
                    onChange={apply}
                    onReport={() => setReporting(profile.id)}
                    onRemove={() => {
                      setProfiles((all) => all.filter((p) => p.id !== profile.id));
                      setRemoved((r) => [...r, profile.id]);
                      setOpenId(null);
                    }}
                  />
              ))}
              {!shown.length ? (
                <li className="rounded-2xl border border-dashed border-pfg/20 px-5 py-8 text-center text-[14px] text-pfg/55">
                  {tab === "prospective" ? "No one here yet. Add a person you have met first-hand." : "Nothing here yet."}
                </li>
              ) : null}
            </ul>
          </section>
        </div>

        {reportingProfile ? (
          <ReportDialog
            profile={reportingProfile}
            onClose={() => setReporting(null)}
            onRecord={(channel) => {
              const at = new Date().toISOString();
              apply({
                profile: { ...reportingProfile, reports: [...reportingProfile.reports, { at, channel }] },
                event: { text: `Reported to the authorities: ${channel}.`, outcome: "negative" },
              });
              setReporting(null);
            }}
          />
        ) : null}
      </OverlayHost>
    </main>
  );
}
