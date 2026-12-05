import type { ReactNode } from "react";

/**
 * Uppercase section label, e.g. "01 — About us". The number is set in the same face as
 * the label (as the labels were first designed), both a size up from the small eyebrow.
 *
 * `align="center"` is for centred sections: the number sits between two short rules on a
 * line of its own, the label beneath it, so the whole label is symmetrical about the
 * centre line of the heading below at every width.
 */
export function Eyebrow({
  index,
  children,
  className = "",
  tone = "accent",
  align = "start",
  as: Tag = "p",
  id,
}: {
  index?: string;
  children: ReactNode;
  className?: string;
  tone?: "accent" | "mist";
  align?: "start" | "center";
  /** A section without a heading of its own can use its label as one. */
  as?: "p" | "h2";
  id?: string;
}) {
  const color = tone === "accent" ? "text-ivory" : "text-mist";
  const size = "text-[13px] sm:text-[15px]";

  if (align === "center") {
    return (
      <Tag id={id} data-section-label={index ? "" : undefined} className={`eyebrow flex flex-col items-center gap-3 text-center sm:gap-3.5 ${size} ${color} ${className}`}>
        {index ? (
          <span className="flex items-center gap-3 sm:gap-4">
            <span aria-hidden="true" className="h-px w-6 bg-current opacity-60 sm:w-10" />
            {/* the negative margin cancels the trailing letter-spacing, so the number centres optically */}
            <span className="-mr-[0.28em] tabular-nums">{index}</span>
            <span aria-hidden="true" className="h-px w-6 bg-current opacity-60 sm:w-10" />
          </span>
        ) : null}
        <span className="-mr-[0.28em]">{children}</span>
      </Tag>
    );
  }

  // phones: stacked and centred, exactly as the centred labels; from 640px, in one line at the left
  return (
    <Tag
      id={id}
      data-section-label={index ? "" : undefined}
      className={`eyebrow flex flex-col items-center gap-3 text-center sm:flex-row sm:gap-4 sm:text-left ${size} ${color} ${className}`}
    >
      {index ? (
        <span className="flex items-center gap-3 sm:gap-4">
          <span aria-hidden="true" className="h-px w-6 bg-current opacity-60 sm:hidden" />
          <span className="-mr-[0.28em] tabular-nums sm:mr-0">{index}</span>
          <span aria-hidden="true" className="h-px w-6 bg-current opacity-60 sm:w-10" />
        </span>
      ) : (
        <span aria-hidden="true" className="h-px w-10 bg-current opacity-60" />
      )}
      <span className="-mr-[0.28em] sm:mr-0">{children}</span>
    </Tag>
  );
}
