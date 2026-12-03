import type { Metadata } from "next";
import { cookies } from "next/headers";
import { CONTROL_COOKIE, defaultsInUse, operatorId, verifySessionToken } from "@/lib/control/auth";
import { loadRecords } from "@/lib/control/records";
import { listPings } from "@/lib/pings";
import { ControlLogin } from "@/components/control/ControlLogin";
import { ControlConsole } from "@/components/control/ControlConsole";

export const metadata: Metadata = {
  title: "Staff Portal",
  description: "Ventrion's in-house portal.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  alternates: { canonical: "/control" },
  icons: { icon: "/brand/ventrion-admin-512.png", apple: "/brand/ventrion-admin-180.png" },
};

export const dynamic = "force-dynamic";

/**
 * ventrion.sa/control: the Staff Portal, separate from the client portal. The records are
 * read on the server and sent only once the session cookie has been verified.
 */
export default async function ControlPage() {
  const token = (await cookies()).get(CONTROL_COOKIE)?.value;
  if (!verifySessionToken(token)) return <ControlLogin />;
  const records = loadRecords();
  const pings = await listPings();
  return (
    <ControlConsole
      seed={records.profiles}
      version={records.version}
      problem={records.problem}
      operator={operatorId()}
      defaults={defaultsInUse()}
      pings={pings}
      now={Date.now()}
    />
  );
}
