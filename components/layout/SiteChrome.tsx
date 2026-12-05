"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Spine } from "./Spine";

/**
 * The site's navigation, spine and footer around every page, except the in-house portal
 * (/control), which has its own bar and nothing of the public site around it.
 */
export function SiteChrome({ navigation, footer, children }: { navigation: ReactNode; footer: ReactNode; children: ReactNode }) {
  const internal = usePathname()?.startsWith("/control") ?? false;
  if (internal) return <>{children}</>;
  return (
    <>
      {navigation}
      <Spine />
      {children}
      {footer}
    </>
  );
}
