"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, LogOut, Plus, RotateCcw } from "lucide-react";
import { LogoMark, LogoWordmark } from "@/components/brand/Logo";
import { TIERS, TIER_COPY, blankProfile, priorityOf, type Profile, type Tier } from "@/lib/control/profiles";
import { ProfileCard, type Change } from "./ProfileCard";
import { ReportDialog } from "./ReportDialog";
import { TZ, newId } from "./format";

/**
 * The Staff Portal. Three lists: Active (the serious ones), Prospective (people known
 * first-hand, before there is a company) and On the radar (internal, at the back of the
 * mind). Each holds profiles, ordered by a priority that works itself out from the stage
 * and the events, with steps set by hand on top.
 *
 * The records arrive from the server (CONTROL_DATA) only after sign-in. Changes are kept
 * in this browser (localStorage) until shared storage is connected, so they belong to the
 * device that made them.
 */

const STORE = "ventrion.staff.v1";

type Stored = { version: string; profiles: Profile[]; removed: string[] };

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

/** This device's profiles, plus any record from the server it has not seen (and not removed). */
function merge(seed: Profile[], stored: Stored | null): Profile[] {
  if (!stored) return seed;
  const have = new Set(stored.profiles.map((p) => p.id));
  const removed = new Set(stored.removed);
  return [...stored.profiles, ...seed.filter((p) => !have.has(p.id) && !removed.has(p.id))];
}

export function ControlConsole({
  seed,
  version,
  problem,
  operator,
  defaults,
  now: serverNow,
}: {
  seed: Profile[];
  version: string;
  problem?: string;
  operator: string;
  defaults: { passphrase: boolean; secret: boolean };
  now: number;
}) {
  const router = useRouter();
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

  // this device's changes
  useEffect(() => {
    const stored = readStore();
    setProfiles(merge(seed, stored));
    setRemoved(stored?.removed ?? []);
    setLoaded(true);
  }, [seed]);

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

  const ranked = useMemo(() => {
    const withPriority = profiles.map((profile) => ({ profile, priority: priorityOf(profile, now) }));
    withPriority.sort((a, b) => b.priority.score - a.priority.score || a.profile.name.localeCompare(b.profile.name));
    return withPriority;
  }, [profiles, now]);

  const counts = useMemo(() => Object.fromEntries(TIERS.map((t) => [t, profiles.filter((p) => p.tier === t).length])) as Record<Tier, number>, [profiles]);
  const shown = ranked.filter((r) => r.profile.tier === tab);
  const high = ranked.filter((r) => r.priority.level === "High" && r.profile.tier === "active").length;
  const reportingProfile = profiles.find((p) => p.id === reporting) ?? null;

  const apply = useCallback(({ profile, event }: Change) => {
    const next = event ? { ...profile, events: [...profile.events, { id: newId("e"), at: new Date().toISOString(), ...event }] } : profile;
    setProfiles((all) => all.map((p) => (p.id === next.id ? next : p)));
  }, []);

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

  return (
    <main id="main" className="min-h-[100svh] overflow-x-hidden bg-[#f4f0e6] text-[#123b30]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0d241d] text-[#f4f0e6]">
        <div className="mx-auto flex h-14 max-w-[64rem] items-center gap-3 px-4 sm:h-16 sm:px-6">
          <LogoMark className="h-7 w-auto shrink-0" />
          <div className="min-w-0">
            <LogoWordmark className="h-[11px] w-auto" />
            <p className="mt-1 font-sans text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#9fd3bd]">Staff Portal</p>
          </div>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <span className="hidden font-mono text-[11px] tracking-[0.08em] text-[#f4f0e6]/60 sm:inline">Riyadh {clock}</span>
            <span className="rounded-full border border-[#9fd3bd]/25 px-2.5 py-1 font-mono text-[10.5px] tracking-[0.12em] text-[#9fd3bd]">{operator}</span>
            <button
              type="button"
              onClick={signOut}
              disabled={leaving}
              aria-label="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#f4f0e6]/75 transition-colors hover:bg-white/10 hover:text-white"
            >
              {leaving ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} /> : <LogOut className="h-4 w-4" strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[64rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
        {defaults.passphrase || defaults.secret ? (
          <p className="mb-5 flex gap-2.5 rounded-2xl border border-[#b52336]/30 bg-[#b52336]/[0.06] px-4 py-3 text-[13.5px] leading-relaxed text-[#7d1323]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>
              {defaults.passphrase ? "This portal still signs in with the default passphrase, which is published with the site's code. " : ""}
              {defaults.secret ? "Its sessions are still sealed with the default key. " : ""}
              Change {defaults.passphrase && defaults.secret ? "both" : "it"} in Vercel (Settings → Environment Variables) before relying on it.
            </span>
          </p>
        ) : null}
        {problem ? <p className="mb-5 rounded-2xl border border-[#b9852c]/35 bg-[#b9852c]/[0.08] px-4 py-3 text-[13.5px] text-[#6d4f19]">{problem}</p> : null}

        {/* at a glance */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { label: "Active", value: counts.active },
            { label: "High priority", value: high },
            { label: "Prospective", value: counts.prospective },
          ].map((s) => (
            <div key={s.label} className="min-w-0 rounded-2xl border border-[#123b30]/10 bg-white/70 px-3 py-3 sm:px-4">
              <p className="font-serif text-[1.9rem] leading-none [font-variant-numeric:lining-nums_tabular-nums]">{s.value}</p>
              <p className="mt-1.5 truncate text-[11.5px] text-[#123b30]/60 sm:text-[12.5px]">{s.label}</p>
            </div>
          ))}
        </div>

        {/* the three lists */}
        <div role="tablist" aria-label="Lists" className="mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-[#123b30]/[0.07] p-1">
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
              className={`min-w-0 rounded-xl px-2 py-2.5 text-[13px] font-medium transition-colors sm:text-[14px] ${tab === t ? "bg-white text-[#123b30] shadow-sm" : "text-[#123b30]/60"}`}
            >
              <span className="sm:hidden">{TIER_COPY[t].short}</span>
              <span className="hidden sm:inline">{TIER_COPY[t].label}</span>
              <span className="ml-1.5 tabular-nums text-[#123b30]/45">{counts[t]}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[13.5px] leading-relaxed text-[#123b30]/65">{TIER_COPY[tab].hint}</p>

        <form onSubmit={add} className="mt-4 flex gap-2">
          <input
            value={adding}
            onChange={(e) => setAdding(e.target.value)}
            placeholder={tab === "active" ? "Add a company" : tab === "prospective" ? "Add a person you have met" : "Add a name to keep in mind"}
            aria-label="Name"
            className="h-12 w-full min-w-0 rounded-xl border border-[#123b30]/15 bg-white px-4 text-[15px] outline-none placeholder:text-[#123b30]/40 focus:border-[#123b30]/45"
          />
          <button type="submit" className="flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-[#123b30] px-4 text-[14px] font-medium text-white">
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" /> Add
          </button>
        </form>

        <ul className="mt-4 space-y-3">
          {shown.map(({ profile, priority }) => (
            <ProfileCard
              key={profile.id}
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
            <li className="rounded-2xl border border-dashed border-[#123b30]/20 px-5 py-8 text-center text-[14px] text-[#123b30]/55">
              {tab === "prospective" ? "No one here yet. Add a person you have met first-hand." : "Nothing here yet."}
            </li>
          ) : null}
        </ul>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#123b30]/10 pt-5 text-[12.5px] leading-relaxed text-[#123b30]/55 sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-[40rem]">
            Changes are saved on this device. Sharing them between devices, and updating the client portal straight from
            here, needs shared storage, which is not connected yet.
          </p>
          <button type="button" onClick={reset} className="inline-flex shrink-0 items-center gap-1.5 self-start text-[#123b30]/70 underline-offset-4 hover:underline">
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" /> Reset this device
          </button>
        </div>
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
    </main>
  );
}
