"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { ClientRecord } from "@/lib/client-portal";
import { EmbossedFrame } from "@/components/brand/Emblem";
import { OrgMark, useEscape } from "./ui";

/**
 * The welcome a client sees the first time they sign in, and only then: a letter in a blind-
 * embossed frame, the Ventrion emblem pressed into its top edge. Their own words come from their
 * record (`welcome`), signed by whoever the record names (`welcome.signature`); without them, a general
 * welcome stands in, signed by Ventrion.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

export function Welcome({ record, onEnter }: { record: ClientRecord; onEnter: () => void }) {
  useEscape(onEnter);
  const name = record.name ?? "";
  const title = record.welcome?.title ?? (name ? `Welcome, ${name}.` : "Welcome.");
  const signature = record.welcome?.signature;
  const paragraphs = record.welcome?.paragraphs ?? [
    "It is a privilege to welcome you.",
    "Every trade we facilitate on your behalf now lives here — each counterparty, each stage and each document, the moment it moves. You have our full attention.",
  ];

  return (
    <div className="fixed inset-0 z-[99] flex items-stretch justify-center bg-pbg text-pfg tall-screen:items-center tall-screen:p-4" role="dialog" aria-modal="true" aria-label={title} data-lenis-prevent>
      <motion.div
        className="relative flex h-full w-full flex-col overflow-y-auto px-4 pb-4 pt-14 tall-screen:h-auto tall-screen:max-h-[calc(100svh-2rem)] tall-screen:max-w-[40rem] tall-screen:px-6 tall-screen:pb-6 tall-screen:pt-12"
        initial="hidden"
        animate="shown"
        variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.16, delayChildren: 0.15 } } }}
      >
        <EmbossedFrame className="flex flex-1 flex-col bg-pfg/[0.02] px-6 pb-8 pt-12 sm:px-10 tall-screen:flex-none">
          {record.logo ? (
            <motion.div variants={{ hidden: { opacity: 0, scale: 0.85 }, shown: { opacity: 1, scale: 1, transition: { duration: 1.1, ease: EASE } } }}>
              <OrgMark name={name} logo={record.logo} size={58} />
            </motion.div>
          ) : null}
          <motion.p variants={{ hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } }} className={`${record.logo ? "mt-7" : ""} font-mono text-[10px] uppercase tracking-[0.3em] text-pgold`}>
            A private welcome
          </motion.p>
          <motion.h2
            variants={{ hidden: { opacity: 0, y: 16 }, shown: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } } }}
            className="mt-3 font-sans text-[1.9rem] font-semibold leading-[1.05] sm:text-[2.6rem]"
          >
            {title}
          </motion.h2>
          <div className="mt-7 space-y-4">
            {paragraphs.map((p, i) => (
              <motion.p
                key={i}
                variants={{ hidden: { opacity: 0, y: 12 }, shown: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } }}
                className={i === 0 ? "font-text text-[1.25rem] italic leading-snug text-pfg sm:text-[1.4rem]" : "text-[15px] leading-[1.7] text-pfg/80"}
              >
                {p}
              </motion.p>
            ))}
          </div>
          <motion.div variants={{ hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0.9 } } }} className="mt-8 flex items-start gap-3">
            <span className="mt-[0.8rem] h-px w-10 shrink-0 bg-pgold/70" />
            {signature ? (
              <span className="min-w-0">
                <span className="block font-text text-[1.1rem] italic text-pfg/85">{signature.name}</span>
                {signature.title ? <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.2em] text-pfg/55">{signature.title}</span> : null}
              </span>
            ) : (
              <span className="font-text text-[1.1rem] italic text-pfg/85">Ventrion</span>
            )}
          </motion.div>
          <motion.button
            type="button"
            onClick={onEnter}
            variants={{ hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } }}
            className="group mt-10 flex w-full items-center justify-between gap-4 bg-burgundy px-6 py-4 font-text text-[17px] text-paper transition-colors hover:bg-burgundy-deep tall-screen:w-auto tall-screen:min-w-[19rem]"
            autoFocus
          >
            Enter your dashboard
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
          </motion.button>
        </EmbossedFrame>
      </motion.div>
    </div>
  );
}
