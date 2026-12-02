"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, FileText, Loader2, Paperclip, Trash2 } from "lucide-react";
import { formatWhen } from "./format";

type Doc = { path: string; name: string; size: number; at: string };

/** Every document a counterparty has sent, and everything to do with them: attach, open, remove. */
export function Documents({ profileId }: { profileId: string }) {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "unavailable" | "uploading">("loading");
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/control/documents?profile=${encodeURIComponent(profileId)}`, { cache: "no-store" });
      const data = (await res.json()) as { status: string; documents: Doc[] };
      if (data.status === "unavailable") return setState("unavailable");
      setDocs(data.documents ?? []);
      setState("ready");
    } catch {
      setState("unavailable");
    }
  }, [profileId]);

  useEffect(() => {
    void load();
  }, [load]);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setState("uploading");
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("profile", profileId);
      form.append("file", file);
      await fetch("/api/control/documents", { method: "POST", body: form }).catch(() => null);
    }
    if (input.current) input.current.value = "";
    await load();
  };

  const remove = async (path: string) => {
    if (!window.confirm("Remove this document?")) return;
    await fetch(`/api/control/documents?path=${encodeURIComponent(path)}`, { method: "DELETE" }).catch(() => null);
    await load();
  };

  if (state === "unavailable") return <p className="text-[13.5px] text-[#123b30]/55">Document storage is not connected yet.</p>;

  return (
    <div>
      <ul className="space-y-1.5">
        {docs.map((d) => (
          <li key={d.path} className="flex items-center gap-2 rounded-xl bg-[#123b30]/[0.04] px-3 py-2">
            <FileText className="h-4 w-4 shrink-0 text-[#123b30]/50" strokeWidth={1.5} aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px]">{d.name}</span>
              <span className="block text-[11.5px] text-[#123b30]/50">
                {formatWhen(String(d.at))} · {Math.max(1, Math.round(d.size / 1024))} KB
              </span>
            </span>
            <a href={`/api/control/documents?path=${encodeURIComponent(d.path)}`} aria-label={`Download ${d.name}`} className="flex h-8 w-8 items-center justify-center rounded-full text-[#123b30]/60 hover:bg-[#123b30]/5">
              <Download className="h-4 w-4" strokeWidth={1.5} />
            </a>
            <button type="button" onClick={() => remove(d.path)} aria-label={`Remove ${d.name}`} className="flex h-8 w-8 items-center justify-center rounded-full text-[#123b30]/45 hover:bg-[#123b30]/5">
              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </li>
        ))}
        {state !== "loading" && !docs.length ? <li className="text-[13.5px] text-[#123b30]/50">No documents yet.</li> : null}
      </ul>
      <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#123b30]/25 px-4 py-3 text-[13.5px] text-[#123b30]/70 hover:border-[#123b30]/50">
        {state === "uploading" || state === "loading" ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} /> : <Paperclip className="h-4 w-4" strokeWidth={1.5} />}
        {state === "uploading" ? "Attaching…" : "Attach documents"}
        <input ref={input} type="file" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
      </label>
    </div>
  );
}
