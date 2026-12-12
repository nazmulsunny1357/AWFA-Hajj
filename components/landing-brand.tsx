import type { ReactNode } from "react";

export function StarMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      >
        <rect x="9" y="9" width="22" height="22" />
        <rect x="9" y="9" width="22" height="22" transform="rotate(45 20 20)" />
        <circle cx="20" cy="20" r="5" />
      </g>
    </svg>
  );
}

export function Brand({
  agencyName = "আওফা হজ্জ কাফেলা",
}: {
  agencyName?: string;
}) {
  return (
    <span className="flex min-w-0 items-center gap-2 md:gap-3">
      <StarMark className="size-8 shrink-0 text-gold md:size-8 lg:size-10" />
      <span className="flex min-w-0 flex-col leading-tight whitespace-nowrap">
        <span className="truncate font-serif text-base font-semibold text-ivory lg:text-xl">
          {agencyName}
        </span>
        <span className="text-[10px] tracking-[0.12em] text-gold uppercase max-[399px]:hidden md:text-xs md:tracking-[0.1em] lg:tracking-[0.18em]">
          AWFA Tours &amp; Travels
        </span>
      </span>
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "dark",
  align = "center",
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  tone?: "dark" | "light";
  align?: "center" | "start";
  id?: string;
}) {
  const light = tone === "light";
  return (
    <div
      className={`flex max-w-2xl flex-col gap-4 ${
        align === "center"
          ? "mx-auto items-center text-center"
          : "items-start text-start"
      }`}
    >
      <span
        className={`flex items-center gap-2 text-sm font-semibold tracking-wide ${
          light ? "text-jade" : "text-gold"
        }`}
      >
        <StarMark className="size-4" />
        {eyebrow}
      </span>
      <h2
        id={id}
        className={`font-serif text-3xl leading-snug font-semibold text-balance md:text-5xl md:leading-tight ${
          light ? "text-emerald" : "text-ivory"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`text-lg leading-relaxed text-pretty ${
            light ? "text-emerald/80" : "text-ivory/75"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-gold/35 bg-emerald/40 px-6 py-10 text-center text-base text-ivory/70">
      {children}
    </div>
  );
}
