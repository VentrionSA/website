import type { Metadata } from "next";
import { cookies } from "next/headers";
import { CONTROL_COOKIE, verifySessionToken } from "@/lib/control/auth";
import { ControlLogin } from "@/components/control/ControlLogin";
import { ControlConsole } from "@/components/control/ControlConsole";

export const metadata: Metadata = {
  title: "Control",
  description: "Ventrion in-house operations.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  alternates: { canonical: "/control" },
};

export const dynamic = "force-dynamic";

/** ventrion.sa/control: the in-house tracking portal, separate from the client portal. */
export default async function ControlPage() {
  const token = (await cookies()).get(CONTROL_COOKIE)?.value;
  return verifySessionToken(token) ? <ControlConsole now={Date.now()} /> : <ControlLogin />;
}
