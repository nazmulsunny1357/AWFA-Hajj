"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BookingTrigger } from "@/components/inquiry-form";
import { SectionHeading } from "@/components/landing-brand";
import { EASE, Reveal } from "@/components/landing-motion";
import { journeySteps } from "@/data/journey";

const TOTAL = journeySteps.length;
const S_PATH =
  "M120 60 H480 A90 90 0 0 1 480 240 H120 A90 90 0 0 0 120 420 H480 A90 90 0 0 1 480 600 H120";
const STEP_IMAGES = [
  "/images/ihram.png",
  "/images/tawaf.png",
  "/images/safa-marwa.png",
  "/images/mina.png",
  "/images/arafat.png",
  "/images/muzdalifah.png",
  "/images/jamarat.png",
  "/images/mina.png",
  "/images/ihram.png",
  "/images/hero-kaaba-night.png",
  "/images/tawaf.png",
];

function toBn(value: number) {
  return value.toLocaleString("bn-BD");
}

function Counter({
  active,
  className = "",
}: {
  active: number;
  className?: string;
}) {
  return (
    <span
      className={`font-serif font-semibold tabular-nums ${className}`}
      aria-live="polite"
    >
      <span className="text-gold">{toBn(active + 1)}</span>
      <span className="text-ivory/50">/{toBn(TOTAL)}</span>
    </span>
  );
}

function JourneyStepImage({
  src,
  alt,
  className,
  sizes,
}: {
  src: string;
  alt: string;
  className: string;
  sizes: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-emerald/70 ${className}`}>
      {!loaded && !failed ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-emerald via-jade/50 to-night motion-safe:animate-pulse"
        />
      ) : null}
      {failed ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 grid place-items-center bg-gradient-to-br from-emerald via-jade/50 to-night text-2xl text-gold"
        >
          ✦
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={`object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function JourneyDesktop() {
  const ref = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const lengthRef = useRef(0);
  const [nodes, setNodes] = useState<{ x: number; y: number }[]>([]);
  const [active, setActive] = useState(0);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });
  const dotX = useMotionValue(120);
  const dotY = useMotionValue(60);
  const barScale = useTransform(progress, [0, 1], [0, 1]);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const length = path.getTotalLength();
    lengthRef.current = length;
    setNodes(
      journeySteps.map((_, index) => {
        const point = path.getPointAtLength((length * index) / (TOTAL - 1));
        return { x: point.x, y: point.y };
      }),
    );
  }, []);

  useMotionValueEvent(progress, "change", (value) => {
    const path = pathRef.current;
    const clamped = Math.min(1, Math.max(0, value));
    if (path && lengthRef.current) {
      const point = path.getPointAtLength(lengthRef.current * clamped);
      dotX.set(point.x);
      dotY.set(point.y);
    }
    const index = Math.min(TOTAL - 1, Math.round(clamped * (TOTAL - 1)));
    setActive((previous) => (previous === index ? previous : index));
  });

  const step = journeySteps[active];
  const isLast = active === TOTAL - 1;

  return (
    <div
      ref={ref}
      className="relative hidden lg:block"
      style={{ height: `${TOTAL * 34}vh` }}
    >
      <div className="sticky top-20 flex h-[calc(100svh-5rem)] items-center">
        <div className="pointer-events-none absolute inset-x-0 top-2 z-20 mx-auto flex max-w-[1200px] justify-end px-8">
          <div className="glass-strong rounded-full px-4 py-1.5">
            <Counter active={active} className="text-2xl" />
          </div>
        </div>
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-2 items-center gap-10 px-8 pt-10">
          <div className="relative">
            <svg
              viewBox="0 0 600 660"
              className="h-auto max-h-[65vh] w-full"
              aria-hidden="true"
            >
              <path
                d={S_PATH}
                fill="none"
                stroke="var(--gold)"
                strokeOpacity="0.18"
                strokeWidth="2"
                strokeDasharray="4 8"
              />
              <motion.path
                ref={pathRef}
                d={S_PATH}
                fill="none"
                stroke="var(--gold)"
                strokeWidth="3"
                strokeLinecap="round"
                style={{ pathLength: progress }}
              />
              {nodes.map((node, index) => {
                const reached = index <= active;
                return (
                  <g
                    key={journeySteps[index].name}
                    transform={`translate(${node.x} ${node.y})`}
                  >
                    <circle
                      r={index === active ? 22 : 17}
                      fill={reached ? "var(--gold)" : "var(--night)"}
                      stroke="var(--gold)"
                      strokeOpacity={reached ? 1 : 0.45}
                      strokeWidth="1.5"
                      style={{
                        transition: "r 0.5s var(--ease-sacred), fill 0.5s",
                      }}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="15"
                      fontWeight="600"
                      fill={reached ? "var(--night)" : "var(--ivory)"}
                      fillOpacity={reached ? 1 : 0.7}
                      className="font-serif"
                    >
                      {toBn(index + 1)}
                    </text>
                  </g>
                );
              })}
              <motion.g style={{ x: dotX, y: dotY }}>
                <circle r="30" fill="var(--gold)" opacity="0.14" />
                <circle r="14" fill="var(--gold)" opacity="0.3" />
                <circle r="7" fill="var(--ivory)" />
              </motion.g>
            </svg>
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex items-end justify-between gap-4">
              <span className="text-base text-ivory/70">হজের ধাপ</span>
              <span className="text-base text-ivory/70">{step.name}</span>
            </div>
            <div
              className="h-1 overflow-hidden rounded-full bg-ivory/10"
              aria-hidden="true"
            >
              <motion.div
                className="h-full origin-left rounded-full bg-gold"
                style={{ scaleX: barScale }}
              />
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={active}
                initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -16 }}
                transition={{ duration: reducedMotion ? 0 : 0.45, ease: EASE }}
                className="glass flex flex-col gap-5 rounded-2xl p-5"
              >
                <JourneyStepImage
                  key={STEP_IMAGES[active]}
                  src={STEP_IMAGES[active]}
                  alt={step.name}
                  className="aspect-[16/9] w-full rounded-xl"
                  sizes="480px"
                />
                <div className="flex flex-col gap-2 px-1 pb-1">
                  <h3 className="font-serif text-3xl font-semibold text-ivory">
                    {step.name}
                  </h3>
                  <p className="text-lg leading-relaxed text-pretty text-ivory/80">
                    {step.description}
                  </p>
                </div>
              </motion.article>
            </AnimatePresence>
            <div className="min-h-14">
              <AnimatePresence>
                {isLast ? (
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: 16 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.5,
                      ease: EASE,
                    }}
                  >
                    <BookingTrigger className="shimmer gold-glow flex h-14 items-center justify-center rounded-2xl bg-gold px-7 text-lg font-semibold text-night">
                      আপনার হজ্জের সফর শুরু করুন
                    </BookingTrigger>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function JourneyMobile() {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 65%", "end 65%"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 32,
    restDelta: 0.001,
  });
  const dotY = useTransform(progress, [0, 1], ["0%", "100%"]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const index = Math.min(TOTAL - 1, Math.max(0, Math.floor(value * TOTAL)));
    setActive((previous) => (previous === index ? previous : index));
  });

  return (
    <div className="flex flex-col gap-8 lg:hidden">
      <div className="glass-strong sticky top-[calc(4.5rem+0.5rem)] z-10 flex items-center justify-between gap-4 rounded-2xl px-4 py-3 md:top-[calc(5rem+0.5rem)]">
        <span className="truncate text-base text-ivory">
          <span className="text-ivory/60">ধাপ: </span>
          {journeySteps[active].name}
        </span>
        <Counter active={active} className="text-xl" />
        <motion.span
          aria-hidden="true"
          className="absolute inset-x-4 bottom-0 h-0.5 origin-left rounded-full bg-gold"
          style={{ scaleX: progress }}
        />
      </div>

      <ol ref={listRef} className="relative flex flex-col gap-6 ps-14">
        <span
          aria-hidden="true"
          className="absolute start-5 top-2 bottom-2 w-0.5 rounded-full bg-gold/15"
        />
        <motion.span
          aria-hidden="true"
          className="absolute start-5 top-2 bottom-2 w-0.5 origin-top rounded-full bg-gold"
          style={{ scaleY: progress }}
        />
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute start-5 top-2 bottom-2 w-0.5"
          style={{ y: dotY }}
        >
          <span className="absolute -start-[11px] -top-3 size-6 rounded-full bg-gold/30" />
          <span className="absolute -start-[5px] -top-1.5 size-3 rounded-full bg-ivory shadow-[0_0_14px_var(--gold)]" />
        </motion.span>
        {journeySteps.map((step, index) => {
          const isActive = index === active;
          const reached = index <= active;
          return (
            <motion.li
              key={step.name}
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: reducedMotion ? 0 : 0.6, ease: EASE }}
              className="relative"
            >
              <span
                aria-hidden="true"
                className={`absolute -start-14 top-4 grid size-10 place-items-center rounded-full border font-serif text-base font-semibold transition-colors duration-500 ${
                  reached
                    ? "border-gold bg-gold text-night"
                    : "border-gold/40 bg-night text-ivory/70"
                }`}
              >
                {toBn(index + 1)}
              </span>
              <article
                className={`relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-emerald/50 p-4 transition-opacity duration-500 ${
                  isActive
                    ? "border-gold/70 opacity-100"
                    : "border-gold/15 opacity-60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <JourneyStepImage
                    src={STEP_IMAGES[index]}
                    alt=""
                    className="size-14 shrink-0 rounded-xl"
                    sizes="56px"
                  />
                  <h3 className="font-serif text-xl font-semibold text-ivory">
                    <span className="sr-only">{`ধাপ ${toBn(index + 1)}: `}</span>
                    {step.name}
                  </h3>
                </div>
                <p className="text-base leading-relaxed text-pretty text-ivory/80">
                  {step.description}
                </p>
              </article>
            </motion.li>
          );
        })}
      </ol>
      <div className="flex flex-col items-stretch rounded-2xl border border-gold/30 bg-emerald/60 p-5 text-center">
        <BookingTrigger className="shimmer gold-glow flex h-14 items-center justify-center rounded-2xl bg-gold px-4 text-base font-semibold text-night sm:text-lg">
          আপনার হজ্জের সফর শুরু করুন
        </BookingTrigger>
      </div>
    </div>
  );
}

export default function JourneyTimeline() {
  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="star-pattern relative bg-night pt-20 md:pt-28 lg:pb-0"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 pb-20 md:px-8 lg:pb-0">
        <Reveal>
          <SectionHeading
            id="journey-title"
            eyebrow="হজের সফর"
            title="ধাপে ধাপে হজের সফর"
            description="হজের সফরের ধাপগুলো একে একে দেখুন।"
          />
        </Reveal>
        <JourneyMobile />
      </div>
      <JourneyDesktop />
    </section>
  );
}
