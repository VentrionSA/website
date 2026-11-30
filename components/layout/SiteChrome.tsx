"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * The site's navigation and footer around every page, except the in-house portal
 * (/control), which has its own bar and nothing of the public site around it.
 */
export function SiteChrome({ navigation, footer, children }: { navigation: ReactNode; footer: ReactNode; children: ReactNode }) {
  const internal = usePathname()?.startsWith("/control") ?? false;
  if (internal) return <>{children}</>;
  return (
    <>
      {navigation}
      {children}
      {footer}
    </>
  );
}
