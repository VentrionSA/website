import Image from "next/image";
import Link from "next/link";
import footerShip from "@/assets/images/backdrops/footer-icebreaker.jpg";
import { LogoMark, LogoWordmark } from "@/components/brand/Logo";
import { Ornament } from "@/components/ui/Ornament";
import { PortalTrigger } from "@/components/portal/ClientPortal";
import { NAV_LINKS } from "@/lib/content";
import { getMailtoHref, getPhoneDisplay, getTelHref, getWhatsAppHref, siteConfig } from "@/lib/site";

const linkClass = "link-draw text-sm text-ivory/80 transition-colors duration-500 hover:text-ivory";
const labelClass = "text-[10px] uppercase tracking-[0.24em] text-mist";

export function Footer() {
  const mail = getMailtoHref();
  const tel = getTelHref();
  const phone = getPhoneDisplay();
  const whatsapp = getWhatsAppHref();
  const year = new Date().getFullYear();

  return (
    <footer className="relative isolate overflow-hidden bg-ink" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      {/* The floating star: its centre sits exactly on the right edge, so half of it lies beyond
          the page and half reaches in. The outer box places it; the star itself floats. */}
      {/* a tanker cutting through pack ice, seen from above, behind everything; the words sit on a frosted ivory panel */}
      <Image src={footerShip} alt="" fill sizes="100vw" quality={100} placeholder="blur" className="-z-10 object-cover object-[50%_45%]" />
      <div className="shell relative pb-[clamp(1.5rem,4vw,3rem)] pt-[clamp(12rem,22vw,18rem)]">
        <div className="relative overflow-hidden bg-ink/[0.64] px-6 pb-10 pt-6 sm:bg-ink/[0.72] shadow-[0_30px_80px_-30px_rgba(9,24,19,0.55)] ring-1 ring-white/40 backdrop-blur-[6px] sm:px-10 lg:px-14 lg:pt-10">
        <div aria-hidden="true" className="pointer-events-none absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 text-mark/[0.06]">
          <LogoMark className="float-mark h-[70vw] w-auto max-h-[620px] lg:h-[30vw]" />
        </div>
        <div className="relative">
        <Ornament className="mb-14 lg:mb-20" />
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <a href="/#top" className="inline-flex items-center gap-4 text-ivory" aria-label="Ventrion — back to top">
              <LogoMark className="h-12 w-auto text-mark" />
              <LogoWordmark className="h-[15px] w-auto" />
            </a>
            <p className="display-sm mt-10 text-ivory">
              <span className="block">Creating opportunities.</span>
              <em className="block text-burgundy">In every direction.</em>
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-mist">An independent trade facilitation company.</p>
          </div>

          <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-8">
            <p className="eyebrow mb-6 text-ivory">Navigate</p>
            <ul className="space-y-3.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={linkClass}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="eyebrow mb-6 text-ivory">Contact</p>
            <ul className="space-y-4 text-sm">
              {tel && phone ? (
                <li className="flex flex-col gap-1">
                  <span className={labelClass}>Telephone</span>
                  <a href={tel} className={`${linkClass} self-start`}>
                    {phone}
                  </a>
                </li>
              ) : null}
              {mail ? (
                <li className="flex flex-col gap-1">
                  <span className={labelClass}>Email</span>
                  <a href={mail} className={`${linkClass} self-start`}>
                    {siteConfig.email}
                  </a>
                </li>
              ) : null}
              {whatsapp ? (
                <li className="flex flex-col gap-1">
                  <span className={labelClass}>WhatsApp</span>
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${linkClass} self-start`}>
                    {siteConfig.whatsappNumber}
                  </a>
                </li>
              ) : null}
              <li className="flex flex-col gap-1">
                <span className={labelClass}>Client portal</span>
                <PortalTrigger className={`${linkClass} self-start text-left`}>Track your investment</PortalTrigger>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-24 flex flex-col gap-5 border-t border-line pt-8 text-xs text-mist sm:flex-row sm:items-center sm:justify-between lg:mt-32">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <li>
              <Link href="/privacy" className="link-draw transition-colors duration-500 hover:text-ivory">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="link-draw transition-colors duration-500 hover:text-ivory">
                Terms of Use
              </Link>
            </li>
            <li>
              <Link href="/control" prefetch={false} className="link-draw transition-colors duration-500 hover:text-ivory">
                Staff Portal
              </Link>
            </li>
            <li>
              <a href="/#top" className="link-draw transition-colors duration-500 hover:text-ivory">
                Back to top ↑
              </a>
            </li>
          </ul>
        </div>
        </div>
        </div>
      </div>
    </footer>
  );
}
