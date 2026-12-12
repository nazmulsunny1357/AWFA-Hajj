"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type Ref,
  type ReactNode,
  type UIEvent,
} from "react";
import { ContactButton } from "@/components/cta/contact-button";
import {
  CALL_PHONE_DISPLAY,
  CALL_PHONE_HREF,
  getWhatsAppHref,
} from "@/components/cta/contact-info";
import { PhoneIcon, WhatsAppIcon } from "@/components/cta/icons";
import { BookingTrigger, useBookingSheet } from "@/components/inquiry-form";
import {
  EmptyState,
  SectionHeading,
  StarMark,
} from "@/components/landing-brand";
import { EASE, Reveal } from "@/components/landing-motion";
import type {
  PublicFaq,
  PublicGalleryItem,
  PublicGuide,
  PublicPackage,
} from "@/services/public-content";

export { PackagesSection } from "@/components/package-catalog";

const serviceItems = [
  {
    icon: "hajj",
    title: "হজ প্যাকেজ",
    description: "পরিকল্পিত হজ সফরের সেবা",
  },
  {
    icon: "umrah",
    title: "উমরাহ প্যাকেজ",
    description: "নির্দিষ্ট সময়ের উমরাহ সেবা",
  },
  {
    icon: "guide",
    title: "দলনেতা ও গাইড",
    description: "অভিজ্ঞ গাইডের সহায়তা",
  },
  {
    icon: "travel",
    title: "যাত্রা সহায়তা",
    description: "প্রস্তুতি থেকে ফিরে আসা পর্যন্ত সহযোগিতা",
  },
] as const;

const SERVICE_PATHS: Record<(typeof serviceItems)[number]["icon"], string[]> = {
  hajj: [
    "M4 8.5 12 4l8 4.5v11H4Z",
    "M4 8.5 12 13l8-4.5",
    "M12 13v6.5",
    "M9.5 19.5v-3h5v3",
  ],
  umrah: [
    "M3.5 8 12 3.5 20.5 8v10H3.5Z",
    "M3.5 8 12 12.5 20.5 8",
    "M12 12.5V18",
    "M9.5 18v-3h5v3",
  ],
  guide: [
    "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
    "M8 8h4M8 12h3M8 16h2",
    "M15.5 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
    "M13.5 16a2 2 0 0 1 4 0",
  ],
  travel: ["M3 7h18v12H3Z", "M3 10h18", "M7 15h4", "M16 15h.01"],
};

function ServiceIcon({
  icon,
}: {
  icon: (typeof serviceItems)[number]["icon"];
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-9 md:size-10"
      fill="none"
      aria-hidden="true"
    >
      {SERVICE_PATHS[icon].map((path) => (
        <path
          key={path}
          d={path}
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

function ServiceCard({
  icon,
  title,
  description,
}: {
  icon: (typeof serviceItems)[number]["icon"];
  title: string;
  description: string;
}) {
  return (
    <motion.article className="group star-pattern relative flex h-full flex-col gap-4 overflow-hidden rounded-2xl border border-gold/35 bg-emerald p-5 text-ivory shadow-[0_16px_40px_-24px_rgb(6_20_15_/_0.48),0_4px_14px_-8px_rgb(6_20_15_/_0.28)] transition-[transform,box-shadow] duration-500 ease-[var(--ease-sacred)] hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgb(201_162_75_/_0.2),0_20px_46px_-20px_rgb(201_162_75_/_0.32),0_18px_36px_-20px_rgb(6_20_15_/_0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:gap-5 md:p-7">
      <span className="absolute end-5 top-4 font-serif text-sm tracking-[0.18em] text-gold/80 md:end-7 md:top-6">
        {(
          serviceItems.findIndex((item) => item.title === title) + 1
        ).toLocaleString("bn-BD", { minimumIntegerDigits: 2 })}
      </span>
      <span className="grid size-16 place-items-center rounded-full border border-gold/45 bg-night/45 text-gold shadow-[inset_0_0_0_4px_rgb(201_162_75_/_0.08),0_8px_20px_-12px_rgb(6_20_15_/_0.8)] md:size-[4.5rem]">
        <ServiceIcon icon={icon} />
      </span>
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="font-serif text-xl font-semibold md:text-2xl">
          {title}
        </h3>
        <p className="text-base leading-relaxed text-pretty text-ivory/75">
          {description}
        </p>
        <span
          aria-hidden="true"
          className="mt-2 h-px w-full origin-left scale-x-0 bg-gold/80 transition-transform duration-500 ease-[var(--ease-sacred)] group-hover:scale-x-100"
        />
      </div>
    </motion.article>
  );
}

function SectionCardStagger({
  children,
  className,
  ref,
  onScroll,
}: {
  children: ReactNode;
  className: string;
  ref?: Ref<HTMLDivElement>;
  onScroll?: (event: UIEvent<HTMLDivElement>) => void;
}) {
  const [fallbackVisible, setFallbackVisible] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const timeout = window.setTimeout(() => setFallbackVisible(true), 1200);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      animate={fallbackVisible ? "show" : undefined}
      ref={ref}
      onScroll={onScroll}
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        show: {
          transition: { staggerChildren: reducedMotion ? 0 : 0.07 },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

function SectionCardStaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={{
        hidden: {
          opacity: reducedMotion ? 1 : 0,
          y: reducedMotion ? 0 : 24,
        },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: reducedMotion ? 0 : 0.7, ease: EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function ServicesSection() {
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="star-pattern-light bg-ivory py-20 md:py-28"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-5 md:px-8">
        <Reveal>
          <SectionHeading
            id="services-title"
            tone="light"
            eyebrow="আমাদের সেবা"
            title="পবিত্র যাত্রার জন্য পূর্ণাঙ্গ সহায়তা"
          />
        </Reveal>
        <SectionCardStagger className="grid grid-cols-2 gap-3 md:gap-6">
          {serviceItems.map((item) => (
            <SectionCardStaggerItem key={item.title}>
              <ServiceCard {...item} />
            </SectionCardStaggerItem>
          ))}
        </SectionCardStagger>
      </div>
    </section>
  );
}

function formatDate(value?: string | null) {
  if (typeof value !== "string" || !value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

type PackageDetailIcon =
  | "calendar"
  | "duration"
  | "flight"
  | "hotel"
  | "distance"
  | "stay"
  | "shifting"
  | "meal"
  | "laundry"
  | "airline"
  | "schedule"
  | "guide"
  | "luggage"
  | "specialServices";

const PACKAGE_DETAIL_PATHS: Record<PackageDetailIcon, string[]> = {
  calendar: [
    "M7 3v3M17 3v3M4 9h16",
    "M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z",
  ],
  duration: ["M12 7v5l3 2", "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"],
  flight: ["m3 13 7 1 5 7 2-1-2-7 5-2 2 2 2-1-3-5-8 3-5-5-2 1 2 6-5 1Z"],
  hotel: ["M4 20V5l8-2 8 2v15", "M8 20v-6h8v6", "M8 8h.01M12 8h.01M16 8h.01"],
  distance: ["M4 19c4-8 6-8 8-8s4 0 8-6", "M4 19h.01M12 11h.01M20 5h.01"],
  stay: ["M3 20h18", "M5 20V9l7-5 7 5v11", "M9 20v-6h6v6"],
  shifting: ["M4 7h15l-3-3", "m19 7-3 3", "M20 17H5l3 3", "m5 17 3-3"],
  meal: ["M4 12h16", "M6 12a6 6 0 0 1 12 0", "M7 16h10"],
  laundry: [
    "M8 4h8l1 3 3 2v11H4V9l3-2 1-3Z",
    "M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z",
  ],
  airline: ["M3 13 10 14l5 7 2-1-2-7 5-2 2 2 2-1-3-5-8 3-5-5-2 1 2 6-5 1Z"],
  schedule: ["M12 7v5l3 2", "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"],
  guide: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M4 21a8 8 0 0 1 16 0"],
  luggage: [
    "M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
    "M5 7h14v14H5z",
    "M9 7v14M15 7v14",
  ],
  specialServices: [
    "m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z",
  ],
};

function PackageDetailIconMark({
  icon,
  className = "text-gold",
}: {
  icon: PackageDetailIcon;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`size-5 shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PACKAGE_DETAIL_PATHS[icon].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

function withMeterUnit(distance: string | undefined) {
  if (typeof distance !== "string" || !distance || distance.includes("মিটার")) {
    return distance;
  }
  return `${distance} মিটার`;
}

function packageDetails(item: PublicPackage) {
  const duration =
    (typeof item.durationText === "string" && item.durationText.trim()) ||
    (typeof item.durationDays === "number" &&
    Number.isFinite(item.durationDays) &&
    item.durationDays > 0
      ? `${item.durationDays.toLocaleString("bn-BD")} দিন`
      : "");
  const makkahDistance = item.makkahDistance ?? item.makkahHotel?.distance;
  const madinahDistance = item.madinahDistance ?? item.madinahHotel?.distance;
  const legacyHotelDistance =
    !makkahDistance && !madinahDistance ? item.hotelDistance : undefined;
  const specialServices = Array.isArray(item.specialServices)
    ? item.specialServices.filter(
        (service): service is string => typeof service === "string",
      )
    : [];

  return [
    {
      icon: "calendar" as const,
      label: "যাত্রার তারিখ",
      value:
        item.departure == null
          ? "তারিখ শীঘ্রই ঘোষণা"
          : formatDate(item.departure),
    },
    {
      icon: "calendar" as const,
      label: "ফেরার তারিখ",
      value: formatDate(item.return),
    },
    {
      icon: "schedule" as const,
      label: "ফেরার তথ্য",
      value: item.returnNote,
    },
    { icon: "duration" as const, label: "মেয়াদ", value: duration },
    {
      icon: "flight" as const,
      label: "ফ্লাইট",
      value: item.flightType
        ? item.flightType === "direct"
          ? "ডিরেক্ট"
          : "ট্রানজিট"
        : undefined,
    },
    {
      icon: "hotel" as const,
      label: "মক্কার হোটেল",
      value: item.makkahHotel?.name,
    },
    {
      icon: "distance" as const,
      label: "মক্কার হোটেলের দূরত্ব",
      value: withMeterUnit(makkahDistance),
    },
    {
      icon: "hotel" as const,
      label: "মদিনার হোটেল",
      value: item.madinahHotel?.name,
    },
    {
      icon: "distance" as const,
      label: "মদিনার হোটেলের দূরত্ব",
      value: withMeterUnit(madinahDistance),
    },
    {
      icon: "distance" as const,
      label: "হোটেলের দূরত্ব",
      value: withMeterUnit(legacyHotelDistance),
    },
    {
      icon: "stay" as const,
      label: "মিনা ও আরাফাতে অবস্থান",
      value: item.minaArafatStay,
    },
    {
      icon: "shifting" as const,
      label: "শিফটিং ব্যবস্থা",
      value:
        item.shiftingType === "shifting"
          ? "শিফটিং"
          : item.shiftingType === "non_shifting"
            ? "নন-শিফটিং"
            : undefined,
    },
    {
      icon: "meal" as const,
      label: "খাবার",
      value:
        item.meals ??
        (item.mealIncluded === undefined
          ? undefined
          : item.mealIncluded
            ? "অন্তর্ভুক্ত"
            : "অন্তর্ভুক্ত নয়"),
    },
    {
      icon: "laundry" as const,
      label: "লন্ড্রি",
      value: item.laundry === true ? "সুবিধা আছে" : undefined,
    },
    { icon: "airline" as const, label: "বিমান সংস্থা", value: item.airline },
    {
      icon: "schedule" as const,
      label: "ফ্লাইটের সময়সূচি",
      value: item.flightSchedule,
    },
    { icon: "guide" as const, label: "মুয়াল্লিম", value: item.muallim },
    { icon: "luggage" as const, label: "লাগেজ", value: item.luggage },
    {
      icon: "specialServices" as const,
      label: "বিশেষ সেবা",
      value: specialServices.join(" · "),
    },
  ].filter(
    (detail): detail is typeof detail & { value: string } =>
      typeof detail.value === "string" && detail.value.trim() !== "",
  );
}

const tierLabels: Record<NonNullable<PublicPackage["tier"]>, string> = {
  economy: "ইকোনমি",
  standard: "স্ট্যান্ডার্ড",
  premium: "প্রিমিয়াম",
  vip: "ভিআইপি",
};

const tierRibbonStyles: Record<NonNullable<PublicPackage["tier"]>, string> = {
  economy: "bg-[#CFE0FA] text-[#1E3A8A]",
  standard: "bg-[#2563EB] text-white",
  premium: "bg-[#15803D] text-white",
  vip: "bg-gradient-to-r from-[#C9A24B] to-[#D8B969] text-[#0B3D2E]",
};

function PackageCard({ item }: { item: PublicPackage }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [inclusionsOpen, setInclusionsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const inclusionsId = useId();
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
  const inclusionsLabel = `প্যাকেজে অন্তর্ভুক্ত (${inclusions.length.toLocaleString("bn-BD")}টি)`;
  const details = packageDetails(item);
  const availableSeats =
    typeof item.seatsTotal === "number" &&
    Number.isFinite(item.seatsTotal) &&
    typeof item.seatsLeft === "number" &&
    Number.isFinite(item.seatsLeft)
      ? item.seatsLeft
      : undefined;
  const soldOut = availableSeats === 0;
  const priceValue =
    typeof item.price === "number" && Number.isFinite(item.price)
      ? item.price
      : undefined;
  const price =
    priceValue !== undefined
      ? `${priceValue.toLocaleString("bn-BD")} টাকা`
      : "মূল্য জানতে কল করুন";

  useEffect(() => {
    if (!detailsOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [detailsOpen]);

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_rgba(11,61,46,0.12)]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={
            item.type === "hajj"
              ? "/images/hero-kaaba-night.png"
              : "/images/madinah.png"
          }
          alt=""
          fill
          sizes="(min-width: 1024px) 380px, 85vw"
          className="object-cover transition-transform duration-700 ease-[var(--ease-sacred)] hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/10 to-transparent"
        />
        {availableSeats !== undefined && availableSeats > 0 ? (
          <span className="absolute start-3 top-3 rounded-full bg-night px-3 py-2 text-sm font-semibold text-ivory">
            বাকি আসন: {availableSeats.toLocaleString("bn-BD")}টি
          </span>
        ) : null}
        {item.tier ? (
          <>
            <span className="sr-only">{tierLabels[item.tier]}</span>
            <span
              aria-hidden="true"
              className={`absolute top-4 right-[-30px] flex h-[26px] w-[110px] rotate-45 items-center justify-center gap-1 font-sans text-xs font-bold shadow-md ${tierRibbonStyles[item.tier]}`}
            >
              {item.tier === "vip" ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="size-3"
                >
                  <path d="M3.3 14.2 2 6.4l4.1 3.1L10 3l3.9 6.5L18 6.4l-1.3 7.8H3.3Zm.4 1.4h12.6v1.5H3.7v-1.5Z" />
                </svg>
              ) : null}
              {tierLabels[item.tier]}
            </span>
          </>
        ) : null}
        {item.tier && item.type === "hajj" ? (
          <span className="absolute bottom-3 left-3 rounded-full border border-gold/50 bg-night/60 px-3 py-1 text-sm text-gold">
            হজ
          </span>
        ) : !item.tier ? (
          <span className="absolute end-3 bottom-3 rounded-full border border-gold/50 bg-night/60 px-3 py-1 text-sm text-gold">
            {item.type === "hajj" ? "হজ" : "উমরাহ"}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
        <div>
          <p className="text-sm font-semibold text-[#0F6B35]">
            {item.type === "hajj" ? "হজ" : "উমরাহ"}
          </p>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#0F6B35]">
            {item.title}
          </h3>
        </div>
        <dl className="flex flex-col gap-2 text-base">
          {details.map((detail, index) => (
            <div
              key={detail.label}
              className={`flex items-start gap-3 rounded-lg px-3 py-3 ${
                index % 2 === 0 ? "bg-[#F1F1F1]" : "bg-white"
              }`}
            >
              <PackageDetailIconMark
                icon={detail.icon}
                className="text-[#0F6B35]"
              />
              <dt className="min-w-0 flex-1 text-[#222]">{detail.label}</dt>
              <dd className="max-w-[58%] text-right font-semibold text-[#333]">
                {detail.value}
              </dd>
            </div>
          ))}
        </dl>
        {inclusions.length ? (
          <div className="rounded-xl border border-[#D8D8D8] bg-[#F1F1F1] p-4">
            <button
              id={`${inclusionsId}-button`}
              type="button"
              aria-expanded={inclusionsOpen}
              aria-controls={`${inclusionsId}-panel`}
              onClick={() => setInclusionsOpen((open) => !open)}
              className="flex min-h-12 w-full items-center justify-between gap-3 text-left font-semibold text-[#222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3D2E]"
            >
              <span>{inclusionsLabel}</span>
              <svg
                viewBox="0 0 24 24"
                className={`size-5 shrink-0 text-[#0B3D2E] ${
                  inclusionsOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <motion.div
              id={`${inclusionsId}-panel`}
              aria-labelledby={`${inclusionsId}-button`}
              aria-hidden={!inclusionsOpen}
              inert={!inclusionsOpen}
              className="overflow-hidden"
              initial={false}
              animate={
                inclusionsOpen
                  ? { height: "auto", opacity: 1 }
                  : { height: 0, opacity: 0 }
              }
              transition={{
                duration: reducedMotion ? 0 : 0.35,
                ease: EASE,
              }}
            >
              <ul className="flex flex-col gap-2 pt-2 text-base text-[#333]">
                {inclusions.map((inclusion) => (
                  <li key={inclusion} className="flex gap-2">
                    <span className="text-[#0F6B35]" aria-hidden="true">
                      ✓
                    </span>
                    <span>{inclusion}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        ) : null}
        <p className="rounded-xl border border-[#D8D8D8] bg-[#F1F1F1] px-4 py-3 text-lg leading-relaxed font-semibold text-[#222]">
          <span className="block text-sm font-medium text-[#222]">
            প্যাকেজ মূল্য
          </span>
          <span>{price}</span>
        </p>
        {typeof item.priceNote === "string" && item.priceNote.trim() ? (
          <p className="text-base leading-relaxed text-[#333]">
            {item.priceNote}
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => setDetailsOpen(true)}
          className="flex min-h-12 items-center justify-center rounded-2xl border border-[#0B3D2E] px-4 py-3 text-base font-semibold text-[#0B3D2E] transition-colors hover:bg-[#F1F1F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3D2E]"
        >
          বিস্তারিত দেখুন
        </button>
        <BookingTrigger
          packageId={item.id}
          disabled={soldOut}
          className="mt-auto flex min-h-12 items-center justify-center rounded-2xl bg-[#C9A24B] px-4 py-3 text-lg font-semibold text-[#0B3D2E] transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3D2E] disabled:cursor-not-allowed disabled:bg-[#E2D6B6]"
        >
          বুক করুন
        </BookingTrigger>
      </div>
      <dialog
        ref={dialogRef}
        onClose={() => setDetailsOpen(false)}
        aria-labelledby={`package-details-${item.id}`}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-gold/50 bg-emerald p-0 text-ivory shadow-2xl backdrop:bg-night/85"
      >
        <div className="flex items-start justify-between gap-4 border-b border-gold/30 p-5 md:p-7">
          <div>
            <p className="text-sm font-semibold text-gold">
              {item.tier
                ? tierLabels[item.tier]
                : item.type === "hajj"
                  ? "হজ"
                  : "উমরাহ"}
            </p>
            <h2
              id={`package-details-${item.id}`}
              className="mt-1 font-serif text-2xl font-semibold text-ivory"
            >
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
        <div className="flex flex-col gap-6 p-5 md:p-7">
          <dl className="flex flex-col gap-4">
            {details.map((detail) => (
              <div key={detail.label} className="flex items-start gap-3">
                <PackageDetailIconMark icon={detail.icon} />
                <dt className="min-w-0 flex-1 text-ivory">{detail.label}</dt>
                <dd className="max-w-[58%] text-right font-semibold text-ivory">
                  {detail.value}
                </dd>
              </div>
            ))}
          </dl>
          {inclusions.length ? (
            <div>
              <h3 className="font-semibold text-gold">প্যাকেজে অন্তর্ভুক্ত</h3>
              <ul className="mt-2 flex flex-col gap-2">
                {inclusions.map((inclusion) => (
                  <li key={inclusion} className="flex gap-2">
                    <span className="text-gold" aria-hidden="true">
                      ✓
                    </span>
                    <span>{inclusion}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {specialServices.length ? (
            <div>
              <h3 className="font-semibold text-gold">বিশেষ সেবা</h3>
              <ul className="mt-2 flex flex-col gap-2">
                {specialServices.map((service) => (
                  <li key={service} className="flex gap-2">
                    <span className="text-gold" aria-hidden="true">
                      ✓
                    </span>
                    <span>{service}</span>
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
          <p className="rounded-xl border border-gold/30 bg-night px-4 py-3 text-lg font-semibold">
            <span className="block text-sm font-medium">প্যাকেজ মূল্য</span>
            {price}
            {typeof item.priceNote === "string" && item.priceNote.trim() ? (
              <span className="mt-1 block text-base font-normal">
                {item.priceNote}
              </span>
            ) : null}
          </p>
        </div>
      </dialog>
    </article>
  );
}

export function LegacyPackagesSection({
  packages,
  error = false,
}: {
  packages: PublicPackage[];
  error?: boolean;
}) {
  const [typeFilter, setTypeFilter] = useState<"all" | "hajj" | "umrah">("all");
  const reducedMotion = useReducedMotion();
  const visiblePackages =
    typeFilter === "all"
      ? packages
      : packages.filter((item) => item.type === typeFilter);

  return (
    <section
      id="packages"
      aria-labelledby="packages-title"
      className="star-pattern-light relative bg-[#F6F0E6] py-20 md:py-28"
    >
      <div className="relative z-10 mx-auto flex max-w-[1200px] flex-col gap-12 px-5 md:px-8">
        <Reveal>
          <SectionHeading
            id="packages-title"
            eyebrow="সক্রিয় প্যাকেজ"
            title="হজ ও উমরাহ প্যাকেজসমূহ"
            tone="light"
          />
        </Reveal>
        {!error && packages.length ? (
          <>
            <div
              role="group"
              aria-label="প্যাকেজের ধরন"
              className="flex flex-wrap gap-3"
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
                  className={`min-h-12 rounded-full border px-5 py-2 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3D2E] ${
                    typeFilter === type
                      ? "border-[#0B3D2E] bg-[#0B3D2E] text-ivory"
                      : "border-[#0B3D2E]/30 bg-white text-[#0B3D2E] hover:bg-[#F1F1F1]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {visiblePackages.length ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visiblePackages.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.7,
                      ease: EASE,
                      delay: reducedMotion ? 0 : Math.min(index * 0.09, 0.3),
                    }}
                  >
                    <PackageCard item={item} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-[#D8D8D8] bg-white px-6 py-10 text-center text-base text-[#222] shadow-sm">
                এখন কোনো প্যাকেজ নেই, বিস্তারিত জানতে কল করুন
              </p>
            )}
          </>
        ) : error ? (
          <p
            role="alert"
            className="rounded-2xl border border-[#D8D8D8] bg-white px-6 py-10 text-center text-base text-[#222] shadow-sm"
          >
            প্যাকেজের তথ্য লোড করা যায়নি, বিস্তারিত জানতে কল করুন
          </p>
        ) : (
          <p className="rounded-2xl border border-[#D8D8D8] bg-white px-6 py-10 text-center text-base text-[#222] shadow-sm">
            এখন কোনো প্যাকেজ নেই, বিস্তারিত জানতে কল করুন
          </p>
        )}
      </div>
    </section>
  );
}

function GuidePortrait({ guide }: { guide: PublicGuide }) {
  const photo = guide.photo.trim();
  const [imageState, setImageState] = useState<{
    photo: string;
    status: "loading" | "loaded" | "failed";
  }>({ photo, status: "loading" });
  const imageStatus =
    imageState.photo === photo ? imageState.status : "loading";

  return (
    <div
      className="relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-gold bg-emerald shadow-[0_6px_18px_-8px_rgb(6_20_15_/_0.8)]"
      role={!photo || imageStatus === "failed" ? "img" : undefined}
      aria-label={
        !photo || imageStatus === "failed"
          ? `${guide.name} - ছবি নেই`
          : undefined
      }
    >
      <svg
        viewBox="0 0 96 96"
        className={`absolute inset-0 m-auto size-12 text-gold ${
          photo && imageStatus !== "failed" ? "opacity-90" : ""
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="48" cy="36" r="12" />
        <path d="M24 78c2-14 11-22 24-22s22 8 24 22" />
      </svg>
      {photo && imageStatus !== "failed" ? (
        <Image
          src={photo}
          alt={guide.name}
          fill
          sizes="80px"
          loading="lazy"
          onLoad={() => setImageState({ photo, status: "loaded" })}
          onError={() => setImageState({ photo, status: "failed" })}
          className={`object-cover object-top transition-opacity duration-300 ${
            imageStatus === "loaded" ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : null}
    </div>
  );
}

function GuideFactIcon({ type }: { type: "experience" | "languages" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mt-1 size-[18px] shrink-0 text-gold"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {type === "experience" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </>
      )}
    </svg>
  );
}

function GuideCard({ guide }: { guide: PublicGuide }) {
  const role = guide.role.trim();
  const bio = guide.bio.trim();
  const languages = guide.languages
    .map((language) => language.trim())
    .filter(
      (language) =>
        language &&
        !["—", "-", "0", "nan"].includes(language.toLocaleLowerCase()),
    );
  const hasExperience =
    Number.isFinite(guide.experienceYears) && guide.experienceYears > 0;
  const hasRole =
    role && !["—", "-", "0", "nan"].includes(role.toLocaleLowerCase());
  const hasBio =
    bio && !["—", "-", "0", "nan"].includes(bio.toLocaleLowerCase());
  const languageText = languages.join(", ");
  const bioRepeatsRole =
    bio.replace(/\s+/g, " ").toLocaleLowerCase() ===
    role.replace(/\s+/g, " ").toLocaleLowerCase();

  return (
    <article className="star-pattern group relative flex h-full min-h-[280px] flex-col gap-2 overflow-hidden rounded-2xl border border-gold/35 bg-emerald p-5 text-ivory shadow-[0_18px_42px_-26px_rgb(6_20_15_/_0.58),0_4px_14px_-8px_rgb(6_20_15_/_0.28)] transition-transform duration-500 ease-[var(--ease-sacred)] hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="flex w-full items-center gap-4 text-start">
        <GuidePortrait guide={guide} />
        <div className="flex min-w-0 flex-1 flex-col items-start">
          <h3 className="line-clamp-2 font-serif text-[19px] leading-[1.35] font-semibold">
            {guide.name}
          </h3>
          {hasRole ? (
            <p className="text-[14px] leading-[1.35] text-gold">{role}</p>
          ) : null}
        </div>
      </div>
      <div className="h-px w-full shrink-0 bg-gold/30" />
      <div className="flex-1 space-y-1">
        {hasExperience || languageText ? (
          <ul className="space-y-1 text-start text-[15px] leading-[1.6] text-ivory">
            {hasExperience ? (
              <li className="grid grid-cols-[18px_minmax(0,1fr)] items-start gap-2">
                <GuideFactIcon type="experience" />
                <span>
                  {guide.experienceYears.toLocaleString("bn-BD")} বছরের অভিজ্ঞতা
                </span>
              </li>
            ) : null}
            {languageText ? (
              <li className="grid grid-cols-[18px_minmax(0,1fr)] items-start gap-2">
                <GuideFactIcon type="languages" />
                <span>ভাষা: {languageText}</span>
              </li>
            ) : null}
          </ul>
        ) : null}
        {hasBio && !bioRepeatsRole ? (
          <p className="line-clamp-2 text-[15px] leading-[1.6] text-ivory">
            {bio}
          </p>
        ) : null}
      </div>
      <BookingTrigger
        guideId={guide.id}
        disabled={guide.isFull}
        className="mt-auto flex min-h-12 w-full items-center justify-center rounded-xl border border-gold/70 bg-gold px-3 py-2 text-center text-base font-semibold text-night shadow-[0_8px_20px_-12px_rgb(6_20_15_/_0.8)] transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:border-ivory/20 disabled:bg-ivory/15 disabled:text-ivory/65 disabled:shadow-none disabled:hover:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        {guide.isFull ? "পূর্ণ" : "এই গাইডের সাথে বুক করুন"}
      </BookingTrigger>
    </article>
  );
}

export function GuidesSection({ guides }: { guides: PublicGuide[] }) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeGuideIndex, setActiveGuideIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  function updateActiveGuide(event: UIEvent<HTMLDivElement>) {
    const container = event.currentTarget;
    const center =
      container.getBoundingClientRect().left + container.clientWidth / 2;
    const cards = Array.from(container.children);
    const nearest = cards.reduce(
      (closestIndex, card, index) => {
        const bounds = card.getBoundingClientRect();
        const distance = Math.abs(bounds.left + bounds.width / 2 - center);
        return distance < closestIndex.distance
          ? { index, distance }
          : closestIndex;
      },
      { index: 0, distance: Number.POSITIVE_INFINITY },
    );
    setActiveGuideIndex(nearest.index);
  }

  function goToGuide(index: number) {
    const container = carouselRef.current;
    const card = container?.children.item(index);
    if (!container || !(card instanceof HTMLElement)) return;
    const cardBounds = card.getBoundingClientRect();
    const containerBounds = container.getBoundingClientRect();
    const scrollDelta =
      cardBounds.left +
      cardBounds.width / 2 -
      (containerBounds.left + container.clientWidth / 2);
    container.scrollTo({
      left: container.scrollLeft + scrollDelta,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <section
      id="guides"
      aria-labelledby="guides-title"
      className="star-pattern-light bg-ivory py-20 md:py-28"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-5 md:px-8">
        <Reveal>
          <SectionHeading
            id="guides-title"
            tone="light"
            eyebrow="আমাদের গাইড"
            title="অভিজ্ঞ দলের পরিচিতি"
          />
        </Reveal>
        {guides.length ? (
          <>
            <div
              className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-[calc((100%_+_40px_-_min(82vw,340px))/2)] pb-2 md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0"
              ref={carouselRef}
              onScroll={updateActiveGuide}
            >
              {guides.map((guide) => (
                <div
                  key={guide.id}
                  className="flex w-[82vw] max-w-[340px] shrink-0 snap-center md:min-w-[300px] md:flex-[1_1_300px]"
                >
                  <GuideCard guide={guide} />
                </div>
              ))}
            </div>
            {guides.length > 1 ? (
              <div
                className="flex justify-center gap-1 md:hidden"
                role="group"
                aria-label="গাইড কার্ড নির্বাচন করুন"
              >
                {guides.map((guide, index) => (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => goToGuide(index)}
                    className="grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
                    aria-label={`${guide.name} দেখুন`}
                    aria-current={
                      activeGuideIndex === index ? "true" : undefined
                    }
                  >
                    <span
                      aria-hidden="true"
                      className={`size-3 rounded-full transition-colors ${
                        activeGuideIndex === index
                          ? "bg-emerald shadow-[0_0_0_3px_rgb(201_162_75_/_0.32)]"
                          : "bg-emerald/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <EmptyState>বর্তমানে কোনো গাইডের তথ্য প্রকাশ করা নেই।</EmptyState>
        )}
      </div>
    </section>
  );
}

export function GallerySection({ gallery }: { gallery: PublicGalleryItem[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const open = index !== null;
  const count = gallery.length;

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIndex(null);
      if (event.key === "ArrowRight")
        setIndex((current) =>
          current === null ? current : (current + 1) % count,
        );
      if (event.key === "ArrowLeft")
        setIndex((current) =>
          current === null ? current : (current - 1 + count) % count,
        );
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastTrigger.current?.focus();
    };
  }, [open, count]);

  const current = index === null ? null : gallery[index];

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-title"
      className="bg-night py-20 md:py-28"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-5 md:px-8">
        <Reveal>
          <SectionHeading
            id="gallery-title"
            eyebrow="ফটো গ্যালারি"
            title="যাত্রার স্মৃতিচিত্র"
          />
        </Reveal>
        {gallery.length ? (
          <ul className="columns-2 gap-3 md:columns-3 md:gap-4 lg:columns-4">
            {gallery.map((image, imageIndex) => (
              <motion.li
                key={image.id}
                className="mb-3 break-inside-avoid md:mb-4"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.7,
                  ease: EASE,
                  delay: (imageIndex % 4) * 0.08,
                }}
              >
                <button
                  type="button"
                  onClick={(event) => {
                    lastTrigger.current = event.currentTarget;
                    setIndex(imageIndex);
                  }}
                  className="group block w-full overflow-hidden rounded-2xl border border-gold/20"
                  aria-label={`বড় করে দেখুন: ${image.alt}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.image}
                    alt={image.alt}
                    loading="lazy"
                    className="h-auto w-full transition-transform duration-700 ease-[var(--ease-sacred)] group-hover:scale-105"
                  />
                </button>
              </motion.li>
            ))}
          </ul>
        ) : (
          <EmptyState>এখনও কোনো ছবি প্রকাশ করা হয়নি।</EmptyState>
        )}
      </div>
      <AnimatePresence>
        {current && index !== null ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={current.alt}
            className="fixed inset-0 z-[70] flex flex-col bg-night/95"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 md:px-8">
              <span className="text-base text-ivory/70">
                {(index + 1).toLocaleString("bn-BD")} /{" "}
                {count.toLocaleString("bn-BD")}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setIndex(null)}
                className="grid size-12 place-items-center rounded-full border border-gold/40 text-ivory"
                aria-label="বন্ধ করুন"
              >
                ×
              </button>
            </div>
            <div
              className="relative flex flex-1 items-center justify-center px-4"
              onClick={() => setIndex(null)}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  className="relative h-full max-h-[75vh] w-full max-w-5xl"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.4, ease: EASE }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.image}
                    alt={current.alt}
                    className="size-full object-contain"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-5 md:px-8">
              <button
                type="button"
                onClick={() => setIndex((index - 1 + count) % count)}
                className="grid size-14 place-items-center rounded-full border border-gold/40 text-ivory"
                aria-label="আগের ছবি"
              >
                ‹
              </button>
              <p className="text-center text-base text-pretty text-ivory/80">
                {current.alt}
              </p>
              <button
                type="button"
                onClick={() => setIndex((index + 1) % count)}
                className="grid size-14 place-items-center rounded-full border border-gold/40 text-ivory"
                aria-label="পরের ছবি"
              >
                ›
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function FaqItem({
  question,
  answer,
  defaultOpen = false,
}: {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div
      className="rounded-2xl border border-emerald/15 bg-ivory transition-colors data-[open=true]:border-jade/50"
      data-open={open}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-16 w-full items-center justify-between gap-4 px-5 py-4 text-start md:px-6"
        >
          <span className="font-serif text-lg font-semibold text-emerald md:text-xl">
            {question}
          </span>
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-full border border-jade/40 text-jade transition-transform duration-500 ease-[var(--ease-sacred)] ${
              open ? "rotate-45 bg-jade text-ivory" : ""
            }`}
          >
            +
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={id}
            role="region"
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 text-base leading-relaxed text-pretty text-emerald/80 md:px-6 md:text-lg">
              {answer}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function FaqSection({ faqs }: { faqs: PublicFaq[] }) {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="star-pattern-light bg-ivory py-20 md:py-28"
    >
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <SectionHeading
              id="faq-title"
              tone="light"
              align="start"
              eyebrow="সাধারণ জিজ্ঞাসা"
              title="প্রশ্নোত্তর"
            />
          </Reveal>
        </div>
        {faqs.length ? (
          <Reveal className="flex flex-col gap-3">
            {faqs.map((faq, index) => (
              <FaqItem
                key={faq.id}
                question={faq.question}
                answer={faq.answer}
                defaultOpen={index === 0}
              />
            ))}
          </Reveal>
        ) : (
          <EmptyState>এখনও কোনো প্রশ্নোত্তর প্রকাশ করা হয়নি।</EmptyState>
        )}
      </div>
    </section>
  );
}

export function FinalCtaSection() {
  const openBooking = useBookingSheet();

  return (
    <section
      id="inquiry"
      aria-labelledby="cta-title"
      className="bg-night px-5 py-20 md:px-8 md:py-28"
    >
      <Reveal className="star-pattern gold-glow relative mx-auto flex max-w-[1200px] flex-col items-center gap-8 overflow-hidden rounded-3xl border border-gold/35 bg-emerald px-6 py-14 text-center md:px-12 md:py-20">
        <StarMark className="size-14 text-gold" />
        <div className="flex flex-col gap-4">
          <h2
            id="cta-title"
            className="font-serif text-4xl font-bold text-ivory md:text-6xl"
          >
            আপনার যাত্রা শুরু হোক সহজে
          </h2>
          <p className="mx-auto max-w-xl text-lg leading-relaxed text-pretty text-ivory/80 md:text-xl">
            ফর্ম পূরণ করুন। আমাদের প্রতিনিধি আপনার সঙ্গে যোগাযোগ করবে।
          </p>
          <p className="text-base text-ivory/70">
            ফোন: {CALL_PHONE_DISPLAY} · লাইসেন্স নং: 0816 · আফতাবনগর, ঢাকা
          </p>
        </div>
        <ContactButton
          variant="primary"
          size="lg"
          onClick={() => openBooking()}
        >
          বুক করুন
        </ContactButton>
        <div className="flex flex-wrap justify-center gap-3">
          <ContactButton
            variant="call"
            size="lg"
            href={CALL_PHONE_HREF}
            icon={<PhoneIcon className="size-5" />}
            aria-label="কল করুন"
          >
            কল করুন
          </ContactButton>
          <ContactButton
            variant="whatsapp"
            size="lg"
            href={getWhatsAppHref()}
            target="_blank"
            rel="noopener noreferrer"
            icon={<WhatsAppIcon className="size-5" />}
          >
            WhatsApp-এ কথা বলুন
          </ContactButton>
        </div>
      </Reveal>
    </section>
  );
}

export function SiteFooter({ agencyName }: { agencyName: string }) {
  return (
    <footer className="star-pattern scroll-mb-28 border-t border-gold/20 bg-night pt-16 pb-[calc(11rem+env(safe-area-inset-bottom))] text-ivory">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 md:grid-cols-2 md:px-8 lg:grid-cols-[1.2fr_0.8fr_1fr]">
        <div className="flex flex-col gap-5">
          <p className="font-serif text-xl font-semibold text-ivory">
            {agencyName}
          </p>
          <p className="text-base leading-relaxed text-ivory/80">
            হজ লাইসেন্স নং ০৮১৬ · আফতাবনগর, ঢাকা
          </p>
          <p className="flex min-h-12 items-center gap-3 text-lg font-semibold text-ivory">
            <PhoneIcon className="size-5 text-gold" />
            {CALL_PHONE_DISPLAY}
          </p>
        </div>
        <nav aria-label="দ্রুত লিংক" className="flex flex-col gap-2">
          <h2 className="font-serif text-lg font-semibold text-gold">
            দ্রুত লিংক
          </h2>
          <a
            className="flex min-h-11 items-center text-base text-ivory/80 hover:text-gold"
            href="#packages"
          >
            প্যাকেজ
          </a>
          <a
            className="flex min-h-11 items-center text-base text-ivory/80 hover:text-gold"
            href="#services"
          >
            সেবাসমূহ
          </a>
          <a
            className="flex min-h-11 items-center text-base text-ivory/80 hover:text-gold"
            href="#journey"
          >
            হজের ধাপ
          </a>
        </nav>
        <div className="flex flex-col gap-2">
          <h2 className="font-serif text-lg font-semibold text-gold">
            যোগাযোগ
          </h2>
          <p className="text-base leading-relaxed text-ivory/80">
            আফতাবনগর, ঢাকা
          </p>
          <p className="text-base text-ivory/80">লাইসেন্স নং ০৮১৬</p>
        </div>
      </div>
    </footer>
  );
}
