import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { ClientPortalProvider } from "@/components/portal/ClientPortal";
import { MARKETS } from "@/lib/content";
import { getPhoneDisplay, getSiteUrl, isPlaceholder, siteConfig } from "@/lib/site";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

// Text serif with optical sizes: the navigation, hero details and the hero strip.
const textSerif = Source_Serif_4({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-source",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const siteUrl = getSiteUrl();
const title = "Ventrion — Creating opportunities. In every direction.";
const description = siteConfig.description;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s — Ventrion" },
  description,
  applicationName: "Ventrion",
  keywords: [
    "Ventrion",
    "Trade facilitation",
    "Independent trade facilitation",
    "Trusted trade network",
    "International trade network",
    "Middle East trade",
    "Central Asia trade",
    "Asia trade",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Ventrion",
    title,
    description,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
  category: "business",
};

export const viewport: Viewport = {
  themeColor: "#123b30",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: siteConfig.name,
        url: siteUrl,
        logo: `${siteUrl}/brand/ventrion-logo-512.png`,
        description: siteConfig.description,
        slogan: "Creating opportunities. In every direction.",
        areaServed: MARKETS.map((m) => ({ "@type": "Country", name: m.name })),
        knowsAbout: ["Trade facilitation", "International trade"],
        ...(!isPlaceholder(siteConfig.email)
          ? {
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "sales",
                email: siteConfig.email,
                ...(getPhoneDisplay() ? { telephone: getPhoneDisplay() } : {}),
              },
            }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: siteConfig.name,
        inLanguage: "en",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * The hero's height on phones, measured rather than inferred.
 *
 * Safari's bottom bar FLOATS over the page: it hides the foot of the canvas without shortening the
 * document, and it is translucent, so whatever sits under it is legible through it. Two numbers decide
 * whether the next section shows at landing — how much the eye can see, and how much the browser paints
 * — and `100dvh` / `100lvh` are meant to be exactly those. On the owner's phone they were not: two
 * rounds of CSS arithmetic against them left About us showing. This measures both instead.
 *
 * It runs in the document HEAD, before the first paint, so the hero is never laid out at the wrong
 * height and then corrected. It writes nothing from 1024px up, where the hero is sized by CSS alone.
 */
const HERO_METRICS = `(function(){
  var root = document.documentElement, lastV = -1, lastO = -1, queued = 0;
  function measure(){
    queued = 0;
    if (window.innerWidth >= 1024) {
      if (lastV !== -1) { root.style.removeProperty('--hero-visible'); root.style.removeProperty('--hero-overhang'); lastV = lastO = -1; }
      return;
    }
    var vv = window.visualViewport;
    // Pinch-zoom shrinks visualViewport.height -- at 2x it halves. Measuring then would collapse the
    // hero to the zoomed height, so hold the last good numbers until the reader zooms back out.
    if (vv && vv.scale && Math.abs(vv.scale - 1) > 0.01) return;
    var visible = Math.round(vv && vv.height ? vv.height : window.innerHeight);
    if (!visible) return;
    // The canvas: normally the layout viewport, but iOS paints behind its floating bar without widening
    // the layout viewport, so there the screen itself is the only honest upper bound. Two guards keep that
    // heuristic off everything else: a touch screen, because a desktop browser's chrome does NOT slide
    // away and the overhang would never collapse -- a narrow, tall desktop window is within a bar's height
    // of its monitor and would otherwise take a permanent gap below the countries; and a bar-sized gap.
    var canvas = root.clientHeight || visible;
    var screenH = (window.screen && window.screen.height) || 0;
    var touch = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
    if (touch && screenH > canvas && screenH - visible <= 220) canvas = screenH;
    var overhang = Math.max(0, Math.min(canvas - visible, 220));
    // Write ONLY when a number actually changed. The bar slides in and out mid-scroll, and setting a
    // custom property on the root restyles the page -- doing that on every frame is felt as stutter.
    if (visible === lastV && overhang === lastO) return;
    lastV = visible; lastO = overhang;
    root.style.setProperty('--hero-visible', visible + 'px');
    root.style.setProperty('--hero-overhang', overhang + 'px');
  }
  function schedule(){ if (!queued) { queued = 1; requestAnimationFrame(measure); } }
  measure();
  addEventListener('resize', schedule, { passive: true });
  addEventListener('orientationchange', schedule, { passive: true });
  // 'resize' on the visual viewport is the bar sliding in or out. Its 'scroll' is pinch-panning, which
  // cannot change the height we care about, so it is deliberately not listened to.
  if (window.visualViewport) visualViewport.addEventListener('resize', schedule, { passive: true });
})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${serif.variable} ${textSerif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* measured before the first paint; see HERO_METRICS above */}
        <script dangerouslySetInnerHTML={{ __html: HERO_METRICS }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll>
          <ClientPortalProvider>
            <SiteChrome navigation={<Navigation />} footer={<Footer />}>
              {children}
            </SiteChrome>
          </ClientPortalProvider>
        </SmoothScroll>
        <div className="grain" aria-hidden="true" />
        <StructuredData />
      </body>
    </html>
  );
}
