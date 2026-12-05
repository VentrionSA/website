import Image from "next/image";
import { ArrowUpRight, KeyRound, Mail, MapPin, Phone } from "lucide-react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppIcon } from "@/components/ui/icons";
import { PortalTrigger } from "@/components/portal/ClientPortal";
import { getCallAction, getMailtoHref, getWhatsAppHref, siteConfig } from "@/lib/site";
import { MarketClocks } from "./contact/MarketClocks";

const CONTACT_IMAGE = "https://pub-0d530fac6991458aa6853f424f9dee74.r2.dev/KTK/contact_x300015.jpg";

/** The call to action that closes the page: one wide burgundy bar, the number set large. */
function CallBar() {
  const call = getCallAction();
  return (
    <a
      href={call.href}
      className="group relative flex w-full items-center gap-5 overflow-hidden bg-burgundy px-6 py-6 text-left text-paper shadow-[0_30px_60px_-34px_rgba(150,25,42,0.6)] transition-colors duration-500 hover:bg-burgundy-deep sm:gap-7 sm:px-10 sm:py-8"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-paper/10" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full border border-paper/10" />
      <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-paper/45 max-[379px]:hidden sm:h-16 sm:w-16">
        <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full border border-paper/30 [animation-duration:2.4s]" />
        <Phone className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block font-text text-[11px] uppercase tracking-[0.26em] text-paper/75 sm:text-[12px]">{call.label}</span>
        <span className="mt-2 block whitespace-nowrap font-serif text-[clamp(1.75rem,5.2vw,3.5rem)] font-medium leading-[0.95] [font-variant-numeric:lining-nums_tabular-nums]">
          {call.isPhone ? call.detail : "Speak with us"}
        </span>
      </span>
      <span className="relative hidden shrink-0 flex-col items-end gap-3 font-text text-[13px] text-paper/80 sm:flex">
        <ArrowUpRight
          className="h-6 w-6 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        {call.isPhone ? "Private and confidential" : "We will be in touch"}
      </span>
    </a>
  );
}

const linkClass =
  "group inline-flex items-center gap-3 text-[15px] text-ivory transition-opacity duration-500 hover:opacity-80";
const iconClass =
  "flex h-10 w-10 shrink-0 items-center justify-center border border-line-strong transition-colors duration-500 group-hover:border-mark";

export function Contact() {
  const whatsapp = getWhatsAppHref();
  const mail = getMailtoHref();

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative isolate overflow-clip bg-ink pb-[clamp(3rem,6vw,5rem)]">
            <div className="relative isolate pb-[clamp(3.5rem,7vw,6rem)] pt-[clamp(2.5rem,5vw,4.5rem)]">
        <div className="shell relative flex flex-col items-center text-center">
          <Eyebrow index="05" align="center">
            Contact us
          </Eyebrow>
          <SplitHeading id="contact-title" className="display-lg mt-8 max-w-[17ch] text-balance text-ivory">
            Speak with Ventrion <em className="text-burgundy">directly.</em>
          </SplitHeading>

          {/* the photograph at its own wide shape, as the head of the call bar beneath it */}
          <Reveal className="mt-10 w-full max-w-[46rem] sm:mt-12" y={20}>
            <figure className="relative aspect-[25/6] w-full overflow-hidden bg-[#0b1d2a]">
              <Image src={CONTACT_IMAGE} alt="An envelope outlined in amber light over streams of digital data." fill sizes="(min-width: 640px) 46rem, 92vw" quality={85} className="object-cover" />
            </figure>
          </Reveal>

          <Reveal className="mt-5 w-full max-w-[46rem]" y={30}>
            <CallBar />
          </Reveal>

          <Reveal className="mt-9 flex w-full max-w-[60rem] justify-center border-t border-line pt-8" delay={0.1}>
            {/* stacked on phones with the icons in one column; a single centred row from 768px up */}
            <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:gap-0">
              <div className={linkClass}>
                <span className={iconClass}>
                  <MapPin className="h-4 w-4 text-mark" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="flex flex-col text-left">
                  <span className="eyebrow text-[9.5px] text-mist">Location</span>
                  <span className="mt-0.5">Eastern Province, Saudi Arabia</span>
                </span>
              </div>
              {mail ? (
                <>
                  <span aria-hidden="true" className="mx-7 hidden h-9 w-px bg-line-strong md:block lg:mx-10" />
                  <a href={mail} className={linkClass}>
                    <span className={iconClass}>
                      <Mail className="h-4 w-4 text-mark" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="flex flex-col text-left">
                      <span className="eyebrow text-[9.5px] text-mist">Email</span>
                      <span className="mt-0.5">{siteConfig.email}</span>
                    </span>
                  </a>
                </>
              ) : null}
              {whatsapp ? (
                <>
                  <span aria-hidden="true" className="mx-7 hidden h-9 w-px bg-line-strong md:block lg:mx-10" />
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    <span className={iconClass}>
                      <WhatsAppIcon className="h-4 w-4 text-mark" />
                    </span>
                    <span className="flex flex-col text-left">
                      <span className="eyebrow text-[9.5px] text-mist">WhatsApp</span>
                      <span className="mt-0.5">{siteConfig.whatsappNumber}</span>
                    </span>
                  </a>
                </>
              ) : null}
              <span aria-hidden="true" className="mx-7 hidden h-9 w-px bg-line-strong md:block lg:mx-10" />
              <PortalTrigger className={linkClass}>
                <span className={iconClass}>
                  <KeyRound className="h-4 w-4 text-mark" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="flex flex-col text-left">
                  <span className="eyebrow text-[9.5px] text-mist">Client portal</span>
                  <span className="mt-0.5">Track your investment</span>
                </span>
              </PortalTrigger>
            </div>
          </Reveal>
        </div>
      </div>


      {/* the clock wall: the time where our markets are, right now */}
      <div className="shell flex flex-col items-center">
        <Reveal className="mt-[clamp(3.5rem,7vw,5.5rem)] w-full max-w-[60rem]" delay={0.1}>
          <MarketClocks />
        </Reveal>
      </div>
    </section>
  );
}
