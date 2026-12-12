"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BookingTrigger } from "@/components/inquiry-form";
import { SectionHeading } from "@/components/landing-brand";
import { Reveal } from "@/components/landing-motion";
import type { PublicPackage } from "@/services/public-content";

function formatPackageDate(value?: string | null) {
  if (typeof value !== "string" || !value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function withMeterUnit(distance?: string) {
  if (!distance || distance.includes("মিটার")) return distance;
  return `${distance} মিটার`;
}

const tierLabels: Record<NonNullable<PublicPackage["tier"]>, string> = {
  economy: "ইকোনমি",
  standard: "স্ট্যান্ডার্ড",
  premium: "প্রিমিয়াম",
  vip: "ভিআইপি",
};

const tierStyles: Record<NonNullable<PublicPackage["tier"]>, string> = {
  economy: "border-emerald/15 bg-ivory text-emerald",
  standard: "border-jade bg-jade text-white",
  premium: "border-gold bg-gold text-night",
  vip: "border-gold bg-night text-gold",
};

const tierOrder: Record<NonNullable<PublicPackage["tier"]>, number> = {
  economy: 0,
  standard: 1,
  premium: 2,
  vip: 3,
};

type PackageSeries = {
  type: PublicPackage["type"];
  name: string;
  packages: PublicPackage[];
};

function getSeriesName(title: string) {
  return title.split(/\s+[–-]\s+/, 1)[0].trim();
}

function groupPackages(
  packages: PublicPackage[],
  typeFilter: "all" | PublicPackage["type"],
) {
  const types: PublicPackage["type"][] =
    typeFilter === "all" ? ["hajj", "umrah"] : [typeFilter];

  return types.flatMap((type) => {
    const seriesByName = new Map<string, PublicPackage[]>();
    packages
      .filter((item) => item.type === type)
      .forEach((item) => {
        const name = getSeriesName(item.title) || item.title;
        const grouped = seriesByName.get(name) ?? [];
        grouped.push(item);
        seriesByName.set(name, grouped);
      });

    return [...seriesByName].map(([name, seriesPackages]) => ({
      type,
      name,
      packages: seriesPackages
        .map((item, index) => ({ item, index }))
        .sort(
          (first, second) =>
            (first.item.tier ? tierOrder[first.item.tier] : 4) -
              (second.item.tier ? tierOrder[second.item.tier] : 4) ||
            first.index - second.index,
        )
        .map(({ item }) => item),
    }));
  });
}

function PackageIcon({
  kind,
}: {
  kind: "calendar" | "duration" | "flight" | "hotel";
}) {
  const paths = {
    calendar: [
      "M7 3v3M17 3v3M4 9h16",
      "M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z",
    ],
    duration: ["M12 7v5l3 2", "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"],
    flight: ["m3 13 7 1 5 7 2-1-2-7 5-2 2 2 2-1-3-5-8 3-5-5-2 1 2 6-5 1Z"],
    hotel: ["M4 20V5l8-2 8 2v15", "M8 20v-6h8v6", "M8 8h.01M12 8h.01M16 8h.01"],
  } satisfies Record<"calendar" | "duration" | "flight" | "hotel", string[]>;

  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0 text-jade"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[kind].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

function PackageCard({ item }: { item: PublicPackage }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const inclusions = Array.isArray(item.inclusions)
    ? item.inclusions.filter(
        (inclusion): inclusion is string => typeof inclusion === "string",
      )
    : [];
  const specialServices = Array.isArray(item.specialServices)
    ? item.specialServices.filter(
        (service): service is string => typeof service === "string",
      )
    : [];
  const duration =
    (typeof item.durationText === "string" && item.durationText.trim()) ||
    (typeof item.durationDays === "number" &&
    Number.isFinite(item.durationDays) &&
    item.durationDays > 0
      ? `${item.durationDays.toLocaleString("bn-BD")} দিন`
      : undefined);
  const makkahDistance = withMeterUnit(
    item.makkahDistance ?? item.makkahHotel?.distance,
  );
  const madinahDistance = withMeterUnit(
    item.madinahDistance ?? item.madinahHotel?.distance,
  );
  const price =
    typeof item.price === "number" && Number.isFinite(item.price)
      ? `${item.price.toLocaleString("bn-BD")} ৳`
      : "মূল্য জানতে কল করুন";
  const availableSeats =
    typeof item.seatsTotal === "number" && Number.isFinite(item.seatsTotal)
      ? item.seatsTotal
      : undefined;
  const soldOut =
    typeof item.seatsTotal === "number" &&
    typeof item.seatsLeft === "number" &&
    item.seatsLeft === 0;

  useEffect(() => {
    if (!detailsOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [detailsOpen]);

  const detailRows = [
    ["যাত্রার তারিখ", formatPackageDate(item.departure)],
    ["ফেরার তথ্য", item.returnNote],
    ["মেয়াদ", duration],
    ["বিমান সংস্থা", item.airline],
    ["ফ্লাইটের সময়সূচি", item.flightSchedule],
    ["মিনা ও আরাফাতে অবস্থান", item.minaArafatStay],
    ["মুয়াল্লিম", item.muallim],
    ["লাগেজ", item.luggage],
    ["মক্কার হোটেল", item.makkahHotel?.name],
    ["মক্কার হোটেলের দূরত্ব", makkahDistance],
    ["মদিনার হোটেল", item.madinahHotel?.name],
    ["মদিনার হোটেলের দূরত্ব", madinahDistance],
  ].filter(
    (detail): detail is [string, string] =>
      typeof detail[1] === "string" && detail[1].trim() !== "",
  );

  return (
    <article className="flex h-full flex-col rounded-2xl border border-gold/40 bg-white p-5 text-night shadow-[0_12px_36px_rgba(6,20,15,0.1)] md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex min-h-10 items-center rounded-full border px-4 py-1 font-semibold ${
            item.tier
              ? tierStyles[item.tier]
              : "border-emerald/15 bg-ivory text-emerald"
          }`}
        >
          {item.tier
            ? tierLabels[item.tier]
            : item.type === "hajj"
              ? "হজ্জ"
              : "ওমরাহ"}
        </span>
        {availableSeats !== undefined ? (
          <span className="rounded-full border border-jade/25 bg-jade/10 px-3 py-1 font-semibold text-emerald">
            বাকি সিট: {availableSeats.toLocaleString("bn-BD")}
          </span>
        ) : null}
      </div>

      <h3 className="mt-4 min-h-[3.5rem] font-serif text-xl leading-snug font-semibold text-emerald md:text-2xl">
        {item.title}
      </h3>

      <p className="mt-4 rounded-xl border border-gold/25 bg-ivory/70 px-4 py-3">
        <span className="block text-2xl leading-snug font-bold text-emerald">
          {price}
        </span>
        {typeof item.priceNote === "string" && item.priceNote.trim() ? (
          <span className="mt-1 block leading-relaxed text-emerald">
            {item.priceNote}
          </span>
        ) : null}
      </p>

      <ul className="mt-4 flex flex-wrap gap-2" aria-label="মূল তথ্য">
        <li className="inline-flex min-h-10 items-center gap-2 rounded-full bg-ivory px-3 py-1 text-emerald">
          <PackageIcon kind="calendar" />
          {item.departure
            ? formatPackageDate(item.departure) || "তারিখ শীঘ্রই ঘোষণা"
            : "তারিখ শীঘ্রই ঘোষণা"}
        </li>
        {duration ? (
          <li className="inline-flex min-h-10 items-center gap-2 rounded-full bg-ivory px-3 py-1 text-emerald">
            <PackageIcon kind="duration" />
            {duration}
          </li>
        ) : null}
        {item.flightType ? (
          <li className="inline-flex min-h-10 items-center gap-2 rounded-full border border-jade/25 bg-jade/10 px-3 py-1 font-semibold text-emerald">
            <PackageIcon kind="flight" />
            {item.flightType === "direct" ? "ডিরেক্ট" : "ট্রানজিট"}
          </li>
        ) : null}
        {item.mealIncluded === true ? (
          <li className="inline-flex min-h-10 items-center gap-2 rounded-full border border-jade/25 bg-jade/10 px-3 py-1 font-semibold text-emerald">
            <span aria-hidden="true">✓</span>
            খাবারসহ
          </li>
        ) : null}
      </ul>

      <dl className="mt-4 flex flex-col gap-2">
        {item.makkahHotel?.name || makkahDistance ? (
          <div className="flex items-start gap-3 border-b border-emerald/10 pb-2">
            <PackageIcon kind="hotel" />
            <dt className="shrink-0 font-semibold text-emerald">মক্কা:</dt>
            <dd className="min-w-0 text-night">
              {[item.makkahHotel?.name, makkahDistance]
                .filter((value): value is string => Boolean(value))
                .join(" · ")}
            </dd>
          </div>
        ) : null}
        {item.madinahHotel?.name || madinahDistance ? (
          <div className="flex items-start gap-3 border-b border-emerald/10 pb-2">
            <PackageIcon kind="hotel" />
            <dt className="shrink-0 font-semibold text-emerald">মদিনা:</dt>
            <dd className="min-w-0 text-night">
              {[item.madinahHotel?.name, madinahDistance]
                .filter((value): value is string => Boolean(value))
                .join(" · ")}
            </dd>
          </div>
        ) : null}
      </dl>

      {inclusions.length ? (
        <ul className="mt-4 flex flex-col gap-1.5">
          {inclusions.slice(0, 4).map((inclusion, index) => (
            <li
              key={`${index}-${inclusion}`}
              className="flex items-start gap-2"
            >
              <span className="font-bold text-jade" aria-hidden="true">
                ✓
              </span>
              <span className="leading-snug text-night">{inclusion}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setDetailsOpen(true)}
        className="mt-4 flex min-h-12 items-center justify-center rounded-xl border border-emerald px-4 py-2 font-semibold text-emerald transition-colors hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
      >
        বিস্তারিত দেখুন
      </button>
      <BookingTrigger
        packageId={item.id}
        disabled={soldOut}
        className="mt-3 flex min-h-12 items-center justify-center rounded-xl border border-gold bg-gold px-4 py-2 text-lg font-semibold text-night transition-colors hover:bg-[#d8b45d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald disabled:cursor-not-allowed disabled:bg-ivory"
      >
        বুক করুন
      </BookingTrigger>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-modal="true"
        onClose={() => setDetailsOpen(false)}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          dialogRef.current?.close();
          setDetailsOpen(false);
        }}
        onCancel={(event) => {
          event.preventDefault();
          event.currentTarget.close();
          setDetailsOpen(false);
        }}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-gold/50 bg-emerald p-0 text-ivory shadow-2xl backdrop:bg-night/85"
      >
        <div className="flex items-start justify-between gap-4 border-b border-gold/30 p-5 md:p-7">
          <div>
            <p className="font-semibold text-gold">
              {item.tier
                ? tierLabels[item.tier]
                : item.type === "hajj"
                  ? "হজ্জ"
                  : "ওমরাহ"}
            </p>
            <h2 id={titleId} className="mt-1 font-serif text-2xl font-semibold">
              {item.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDetailsOpen(false)}
            className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/50 text-2xl text-ivory hover:bg-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            aria-label="বিস্তারিত বন্ধ করুন"
          >
            ×
          </button>
        </div>
        <div className="flex flex-col gap-5 p-5 md:p-7">
          {detailRows.length ? (
            <dl className="flex flex-col gap-3">
              {detailRows.map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-start justify-between gap-4 border-b border-ivory/15 pb-2"
                >
                  <dt className="text-ivory/85">{label}</dt>
                  <dd className="max-w-[60%] text-right font-semibold text-ivory">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {item.laundry === true ? (
            <p>
              <span className="font-semibold text-gold">লন্ড্রি: </span>
              সুবিধা আছে
            </p>
          ) : null}
          {specialServices.length ? (
            <div>
              <h3 className="font-semibold text-gold">বিশেষ সেবা</h3>
              <ul className="mt-2 flex flex-col gap-2">
                {specialServices.map((service, index) => (
                  <li key={`${index}-${service}`}>{service}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {inclusions.length ? (
            <div>
              <h3 className="font-semibold text-gold">প্যাকেজে অন্তর্ভুক্ত</h3>
              <ul className="mt-2 flex flex-col gap-2">
                {inclusions.map((inclusion, index) => (
                  <li key={`${index}-${inclusion}`} className="flex gap-2">
                    <span className="text-gold" aria-hidden="true">
                      ✓
                    </span>
                    <span>{inclusion}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {typeof item.exclusions === "string" && item.exclusions.trim() ? (
            <p>
              <span className="font-semibold text-gold">অন্তর্ভুক্ত নয়: </span>
              {item.exclusions}
            </p>
          ) : null}
          {typeof item.note === "string" && item.note.trim() ? (
            <p>
              <span className="font-semibold text-gold">বি.দ্র.: </span>
              {item.note}
            </p>
          ) : null}
        </div>
      </dialog>
    </article>
  );
}

function PackageSeriesSection({ series }: { series: PackageSeries }) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const datedDepartures = series.packages
    .map((item) => item.departure)
    .filter((departure): departure is string =>
      Boolean(formatPackageDate(departure)),
    )
    .map((departure) => new Date(departure))
    .filter((date) => Number.isFinite(date.getTime()));
  const earliestDeparture = datedDepartures.length
    ? formatPackageDate(
        new Date(
          Math.min(...datedDepartures.map((date) => date.getTime())),
        ).toISOString(),
      )
    : undefined;

  function updateActiveIndex() {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const start = carousel.getBoundingClientRect().left + carousel.clientLeft;
    const cards = Array.from(carousel.children);
    const nextIndex = cards.reduce(
      (closestIndex, card, index) => {
        const distance = Math.abs(card.getBoundingClientRect().left - start);
        return distance < closestIndex.distance
          ? { index, distance }
          : closestIndex;
      },
      { index: 0, distance: Number.POSITIVE_INFINITY },
    ).index;
    setActiveIndex(nextIndex);
  }

  function goToCard(index: number) {
    const carousel = carouselRef.current;
    const card = carousel?.children.item(index);
    if (!carousel || !(card instanceof HTMLElement)) return;
    carousel.scrollTo({ left: card.offsetLeft, behavior: "smooth" });
  }

  return (
    <section
      aria-label={`${series.name} প্যাকেজসমূহ`}
      className="flex flex-col gap-5"
    >
      <header className="flex flex-wrap items-end justify-between gap-2 border-b border-emerald/20 pb-3">
        <h4 className="font-serif text-xl font-semibold text-emerald md:text-2xl">
          {series.name}
        </h4>
        <p className="font-semibold text-jade">
          {series.packages.length.toLocaleString("bn-BD")} প্যাকেজ
          {earliestDeparture ? ` · ${earliestDeparture}` : ""}
        </p>
      </header>
      <div
        ref={carouselRef}
        onScroll={updateActiveIndex}
        className="no-scrollbar relative -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0"
      >
        {series.packages.map((item) => (
          <div
            key={item.id}
            className="w-[85vw] max-w-[390px] flex-none snap-start md:w-auto md:max-w-none"
          >
            <PackageCard item={item} />
          </div>
        ))}
      </div>
      {series.packages.length > 1 ? (
        <div
          role="group"
          aria-label={`${series.name} প্যাকেজ স্লাইড`}
          className="flex justify-center gap-1 md:hidden"
        >
          {series.packages.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`${index + 1} নম্বর প্যাকেজ দেখুন`}
              aria-current={activeIndex === index ? "true" : undefined}
              onClick={() => goToCard(index)}
              className="grid size-12 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
            >
              <span
                className={`size-4 rounded-full ${
                  activeIndex === index ? "bg-emerald" : "bg-jade/35"
                }`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function PackagesSection({
  packages,
  error = false,
}: {
  packages: PublicPackage[];
  error?: boolean;
}) {
  const [typeFilter, setTypeFilter] = useState<"all" | "hajj" | "umrah">("all");
  const series = groupPackages(packages, typeFilter);

  return (
    <section
      id="packages"
      aria-labelledby="packages-title"
      className="star-pattern-light relative bg-ivory py-12 md:py-20"
    >
      <div className="relative z-10 mx-auto flex max-w-[1200px] flex-col gap-8 px-5 md:gap-10 md:px-8">
        <div className="sticky top-[calc(4.5rem+env(safe-area-inset-top))] z-30 -mx-5 border-b border-gold/35 bg-ivory/95 px-5 py-3 backdrop-blur-md md:top-[calc(5rem+env(safe-area-inset-top))] md:-mx-8 md:px-8">
          <div
            role="group"
            aria-label="প্যাকেজের ধরন"
            className="mx-auto flex max-w-max gap-1 rounded-full border border-gold/50 bg-white p-1"
          >
            {(
              [
                ["all", "সব"],
                ["hajj", "হজ্জ"],
                ["umrah", "ওমরাহ"],
              ] as const
            ).map(([type, label]) => (
              <button
                key={type}
                type="button"
                aria-pressed={typeFilter === type}
                onClick={() => setTypeFilter(type)}
                className={`min-h-12 min-w-16 rounded-full border px-5 py-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald ${
                  typeFilter === type
                    ? "border-gold bg-emerald text-ivory"
                    : "border-transparent text-emerald hover:bg-ivory"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <Reveal>
          <SectionHeading
            id="packages-title"
            eyebrow="সক্রিয় প্যাকেজ"
            title="হজ ও উমরাহ প্যাকেজসমূহ"
            tone="light"
          />
        </Reveal>

        {error ? (
          <p
            role="alert"
            className="rounded-2xl border border-gold/40 bg-white px-6 py-10 text-center text-night shadow-sm"
          >
            প্যাকেজের তথ্য লোড করা যায়নি, বিস্তারিত জানতে কল করুন
          </p>
        ) : series.length ? (
          <div className="flex flex-col gap-10 md:gap-14">
            {(["hajj", "umrah"] as const).map((type) => {
              const typeSeries = series.filter((item) => item.type === type);
              if (!typeSeries.length) return null;
              const heading = type === "hajj" ? "হজ্জ" : "ওমরাহ";

              return (
                <section key={type} aria-label={heading}>
                  <h3 className="mb-6 font-serif text-2xl font-semibold text-emerald md:text-3xl">
                    {heading}
                  </h3>
                  <div className="flex flex-col gap-10 md:gap-14">
                    {typeSeries.map((item) => (
                      <PackageSeriesSection
                        key={`${item.type}-${item.name}`}
                        series={item}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <p className="rounded-2xl border border-gold/40 bg-white px-6 py-10 text-center text-night shadow-sm">
            এখন কোনো প্যাকেজ নেই, বিস্তারিত জানতে কল করুন
          </p>
        )}
      </div>
    </section>
  );
}
