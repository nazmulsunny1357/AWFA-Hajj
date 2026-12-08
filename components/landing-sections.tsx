"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { ContactButton } from "@/components/cta/contact-button";
import {
  CONTACT_PHONE,
  CONTACT_PHONE_HREF,
  getWhatsAppHref,
} from "@/components/cta/contact-info";
import { PhoneIcon, WhatsAppIcon } from "@/components/cta/icons";
import { BookingTrigger, useBookingSheet } from "@/components/inquiry-form";
import {
  EmptyState,
  SectionHeading,
  StarMark,
} from "@/components/landing-brand";
import {
  EASE,
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/landing-motion";
import type {
  PublicFaq,
  PublicGalleryItem,
  PublicGuide,
  PublicPackage,
} from "@/services/public-content";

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
    "M2.5 21h19",
    "M6 21v-7a6 6 0 0 1 12 0v7",
    "M12 8V5.2",
    "M12 2.6a1.3 1.3 0 1 0 .01 0",
    "M3.5 21V9.5M20.5 21V9.5",
    "M10.5 21v-3a1.5 1.5 0 0 1 3 0v3",
  ],
  umrah: [
    "M12 2.8 21 7.3v9.4L12 21.2 3 16.7V7.3Z",
    "M3 7.3 12 11.8l9-4.5",
    "M12 11.8v9.4",
    "M3 10.4l9 4.5 9-4.5",
  ],
  guide: [
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    "M4 21a8 8 0 0 1 16 0",
    "M19 8v6M16 11h6",
  ],
  travel: [
    "M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z",
  ],
};

function ServiceIcon({
  icon,
}: {
  icon: (typeof serviceItems)[number]["icon"];
}) {
  return (
    <svg viewBox="0 0 24 24" className="size-9 md:size-11" aria-hidden="true">
      {SERVICE_PATHS[icon].map((path, index) => (
        <motion.path
          key={path}
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.2 + index * 0.15 }}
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
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [7, -7]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 220,
    damping: 22,
  });

  function onMove(event: PointerEvent<HTMLElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5);
  }
  function reset() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <motion.article
      onPointerMove={onMove}
      onPointerLeave={reset}
      onPointerUp={reset}
      onPointerCancel={reset}
      whileTap={{ scale: 0.98 }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="group relative flex h-full flex-col gap-4 rounded-2xl border border-gold/25 bg-emerald p-5 text-ivory shadow-[0_20px_50px_-30px_var(--night)] md:gap-5 md:p-7"
    >
      <span className="grid size-16 place-items-center rounded-2xl border border-gold/35 bg-night/40 text-gold md:size-20">
        <ServiceIcon icon={icon} />
      </span>
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="font-serif text-xl font-semibold md:text-2xl">
          {title}
        </h3>
        <p className="text-base leading-relaxed text-pretty text-ivory/75">
          {description}
        </p>
      </div>
    </motion.article>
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
        <Stagger className="grid grid-cols-2 gap-3 md:gap-6">
          {serviceItems.map((item) => (
            <StaggerItem key={item.title}>
              <ServiceCard {...item} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function PackageCard({ item }: { item: PublicPackage }) {
  return (
    <article className="glass flex h-full flex-col overflow-hidden rounded-2xl">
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
        {typeof item.seatsLeft === "number" &&
        Number.isFinite(item.seatsLeft) ? (
          <span className="absolute start-3 top-3 flex items-center gap-2 rounded-full bg-night/85 px-3 py-1.5 text-sm font-semibold text-ivory">
            <span className="relative flex size-2.5">
              <span className="pulse-dot absolute inset-0 rounded-full bg-gold" />
              <span className="relative size-2.5 rounded-full bg-gold" />
            </span>
            বাকি আসন: {item.seatsLeft.toLocaleString("bn-BD")}টি
          </span>
        ) : null}
        <span className="absolute end-3 bottom-3 rounded-full border border-gold/50 bg-night/60 px-3 py-1 text-sm text-gold">
          {item.type === "hajj" ? "হজ" : "উমরাহ"}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
        <div>
          <p className="text-sm font-semibold text-gold">
            {item.type === "hajj" ? "হজ" : "উমরাহ"}
          </p>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-ivory">
            {item.title}
          </h3>
        </div>
        <dl className="flex flex-col gap-3 text-base text-ivory/85">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ivory/65">প্রস্থান</dt>
            <dd className="text-right text-lg font-semibold text-ivory">
              {formatDate(item.departure)}
            </dd>
          </div>
          {item.durationText || item.durationDays ? (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ivory/65">মেয়াদ</dt>
              <dd className="text-right text-lg font-semibold text-ivory">
                {item.durationText ??
                  `${item.durationDays?.toLocaleString("bn-BD")} দিন`}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ivory/65">ফ্লাইট</dt>
            <dd className="text-right text-lg font-semibold text-ivory">
              {item.flightType === "direct" ? "সরাসরি" : "আন্তঃযোজন"}
            </dd>
          </div>
          {item.hotelDistance ? (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ivory/65">হোটেল দূরত্ব</dt>
              <dd className="text-right text-lg font-semibold text-ivory">
                {item.hotelDistance}
              </dd>
            </div>
          ) : null}
        </dl>
        <p className="mt-auto rounded-xl border border-gold/30 bg-night/60 px-4 py-3 text-lg leading-relaxed font-semibold text-ivory">
          {item.price !== undefined
            ? `${item.price.toLocaleString("bn-BD")} টাকা`
            : "মূল্য জানতে কল করুন"}
        </p>
        {item.priceNote ? (
          <p className="text-base leading-relaxed text-ivory/85">
            {item.priceNote}
          </p>
        ) : null}
        <BookingTrigger
          packageId={item.id}
          disabled={item.seatsLeft < 1}
          className="flex h-14 items-center justify-center rounded-2xl bg-gold text-lg font-semibold text-night transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {item.seatsLeft < 1 ? "পূর্ণ" : "বুক করুন"}
        </BookingTrigger>
      </div>
    </article>
  );
}

export function PackagesSection({ packages }: { packages: PublicPackage[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function onScroll() {
    const element = scroller.current;
    if (!element) return;
    const card = element.firstElementChild as HTMLElement | null;
    if (!card) return;
    const index = Math.round(element.scrollLeft / (card.offsetWidth + 16));
    setActive(Math.min(packages.length - 1, Math.max(0, index)));
  }

  return (
    <section
      id="packages"
      aria-labelledby="packages-title"
      className="star-pattern relative bg-emerald py-20 md:py-28"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-5 md:px-8">
        <Reveal>
          <SectionHeading
            id="packages-title"
            eyebrow="সক্রিয় প্যাকেজ"
            title="হজ ও উমরাহ প্যাকেজসমূহ"
          />
        </Reveal>
        {packages.length ? (
          <>
            <Stagger className="hidden gap-6 lg:grid lg:grid-cols-3">
              {packages.map((item) => (
                <StaggerItem key={item.id}>
                  <PackageCard item={item} />
                </StaggerItem>
              ))}
            </Stagger>
            <div className="flex flex-col gap-5 lg:hidden">
              <div
                ref={scroller}
                onScroll={onScroll}
                className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2"
                aria-label="প্যাকেজ ক্যারোসেল — সোয়াইপ করুন"
                role="region"
              >
                {packages.map((item) => (
                  <div
                    key={item.id}
                    className="w-[86%] shrink-0 snap-start sm:w-[46%]"
                  >
                    <PackageCard item={item} />
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-2" aria-hidden="true">
                {packages.map((item, index) => (
                  <span
                    key={item.id}
                    className={`size-3 rounded-full bg-ivory/40 transition-transform duration-500 ${
                      index === active ? "scale-x-[2.5] bg-gold" : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          </>
        ) : (
          <EmptyState>এই সময়ে কোনো সক্রিয় প্যাকেজ প্রকাশ করা নেই।</EmptyState>
        )}
      </div>
    </section>
  );
}

function GuideCard({ guide }: { guide: PublicGuide }) {
  return (
    <article className="relative flex h-full flex-col items-center gap-5 rounded-2xl border border-gold/30 bg-emerald p-6 text-center text-ivory">
      {guide.isFull ? (
        <span className="absolute end-4 top-4 rounded-full bg-ivory/15 px-3 py-1 text-sm font-semibold">
          পূর্ণ
        </span>
      ) : null}
      <span className="relative grid size-28 shrink-0 place-items-center overflow-hidden rounded-full border border-gold/40 bg-night/50 font-serif text-3xl font-semibold text-gold">
        {guide.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={guide.photo}
            alt={guide.name}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          guide.name.slice(0, 1)
        )}
      </span>
      <div className="flex flex-col gap-1">
        <h3 className="font-serif text-2xl font-semibold">{guide.name}</h3>
        <p className="text-base text-gold">{guide.role}</p>
      </div>
      {guide.bio ? (
        <p className="text-base leading-relaxed text-pretty text-ivory/80">
          {guide.bio}
        </p>
      ) : null}
      <BookingTrigger
        guideId={guide.id}
        disabled={guide.isFull}
        className="mt-auto flex h-14 w-full items-center justify-center rounded-2xl bg-gold px-4 text-base font-semibold text-night transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:bg-ivory/15 disabled:text-ivory/60 disabled:hover:scale-100"
      >
        {guide.isFull ? "এই গাইড পূর্ণ" : "এই গাইডসহ বুকিং"}
      </BookingTrigger>
    </article>
  );
}

export function GuidesSection({ guides }: { guides: PublicGuide[] }) {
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
          <Stagger className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
            {guides.map((guide) => (
              <StaggerItem
                key={guide.id}
                className="w-[78%] shrink-0 snap-center sm:w-[46%] md:w-auto"
              >
                <GuideCard guide={guide} />
              </StaggerItem>
            ))}
          </Stagger>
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
            ফোন: {CONTACT_PHONE} · লাইসেন্স নং: 0816 · আফতাবনগর, ঢাকা
          </p>
        </div>
        <ContactButton
          variant="primary"
          size="lg"
          onClick={() => openBooking()}
        >
          বুকিং অনুরোধ শুরু করুন
        </ContactButton>
        <div className="flex flex-wrap justify-center gap-3">
          <ContactButton
            variant="call"
            size="lg"
            href={CONTACT_PHONE_HREF}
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
    <footer className="star-pattern scroll-mb-28 border-t border-gold/20 bg-night pt-16 pb-[calc(8rem+env(safe-area-inset-bottom))] text-ivory">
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
            {CONTACT_PHONE}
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
