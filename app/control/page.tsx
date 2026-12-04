import type { Metadata } from "next";
import { cookies } from "next/headers";
import { CONTROL_COOKIE, defaultsInUse, operatorId, verifySessionToken } from "@/lib/control/auth";
import { loadRecords } from "@/lib/control/records";
import { listLogins, listNotices, staffViews, welcomedAt } from "@/lib/portal-server";
import { storeAvailable } from "@/lib/store";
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
 * ventrion.sa/control: the Staff Portal, separate from the client portal. The records, the
 * clients' dashboards, their requests and the login history are read on the server and sent
 * only once the session cookie has been verified.
 */
export default async function ControlPage() {
  const token = (await cookies()).get(CONTROL_COOKIE)?.value;
  if (!verifySessionToken(token)) return <ControlLogin />;
  const records = loadRecords();
  const safely = async <T,>(work: () => Promise<T>, fallback: T) => {
    try {
      return await work();
    } catch (error) {
      console.error("Staff Portal: could not load part of the page", error);
      return fallback;
    }
  };
  const [clients, notices, logins, welcomed] = await Promise.all([
    safely(staffViews, []),
    safely(() => listNotices(), []),
    safely(() => listLogins(), []),
    safely(welcomedAt, {} as Record<string, string>),
  ]);
  return (
    <ControlConsole
      seed={records.profiles}
      version={records.version}
      problem={records.problem}
      operator={operatorId()}
      defaults={defaultsInUse()}
      now={Date.now()}
      clients={clients}
      notices={notices}
      logins={logins}
      welcomed={welcomed}
      storeReady={storeAvailable()}
    />
  );
}
