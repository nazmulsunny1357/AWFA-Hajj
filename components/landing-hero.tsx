"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { BookingTrigger } from "@/components/inquiry-form";
import { EASE } from "@/components/landing-motion";
import TalbiyahPlayer from "@/components/talbiyah-player";

function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let result = Math.imul(value ^ (value >>> 15), 1 | value);
    result =
      (result + Math.imul(result ^ (result >>> 7), 61 | result)) ^ result;
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

const random = seeded(816);
const particles = Array.from({ length: 44 }, (_, index) => ({
  left: `${(random() * 100).toFixed(2)}%`,
  bottom: `${(random() * 30 - 10).toFixed(2)}%`,
  size: 2 + random() * 3,
  duration: `${(12 + random() * 14).toFixed(1)}s`,
  delay: `${(-random() * 20).toFixed(1)}s`,
  drift: `${(random() * 40 - 20).toFixed(0)}px`,
  peak: (0.4 + random() * 0.5).toFixed(2),
  desktopOnly: index >= 28,
}));
const stars = Array.from({ length: 36 }, () => ({
  left: `${(random() * 100).toFixed(2)}%`,
  top: `${(random() * 45).toFixed(2)}%`,
  size: 1 + random() * 2,
  duration: `${(3 + random() * 4).toFixed(1)}s`,
  delay: `${(-random() * 6).toFixed(1)}s`,
}));
const benefits = [
  "যথাযথ গাইডেন্স",
  "সহজ যোগাযোগ",
  "সুষম পরিকল্পনা",
  "নিরাপদ যাত্রা",
];

export default function LandingHero({
  audioAvailable,
}: {
  audioAvailable: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", reduceMotion ? "0%" : "22%"],
  );
  const contentY = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", reduceMotion ? "0%" : "30%"],
  );
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const enterDuration = reduceMotion ? 0 : 0.8;

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-center overflow-hidden bg-night md:min-h-[calc(100svh-5rem)]"
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
        style={{ y: bgY }}
      >
        <Image
          src="/images/hero-kaaba-night.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="ken-burns object-cover object-[70%_center]"
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--night)_70%,transparent)_0%,color-mix(in_oklab,var(--emerald)_70%,transparent)_45%,var(--night)_100%)] md:bg-[linear-gradient(90deg,var(--night)_0%,color-mix(in_oklab,var(--emerald)_82%,transparent)_42%,color-mix(in_oklab,var(--emerald)_35%,transparent)_100%)]"
      />
      <div aria-hidden="true" className="star-pattern absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        {stars.map((star, index) => (
          <span
            key={`star-${index}`}
            className="twinkle absolute rounded-full bg-ivory"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              ["--dur" as string]: star.duration,
              ["--delay" as string]: star.delay,
            }}
          />
        ))}
        {particles.map((particle, index) => (
          <span
            key={`particle-${index}`}
            className={`particle absolute rounded-full bg-gold shadow-[0_0_8px_var(--gold)] ${particle.desktopOnly ? "hidden md:block" : ""}`}
            style={{
              left: particle.left,
              bottom: particle.bottom,
              width: particle.size,
              height: particle.size,
              ["--dur" as string]: particle.duration,
              ["--delay" as string]: particle.delay,
              ["--drift" as string]: particle.drift,
              ["--peak" as string]: particle.peak,
            }}
          />
        ))}
      </div>

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="mx-auto grid w-full max-w-[1200px] items-center gap-5 px-5 pt-24 pb-28 md:gap-12 md:px-8 md:pt-28 md:pb-16 lg:grid-cols-[1.15fr_0.85fr]"
      >
        <div className="flex flex-col items-start gap-5 md:gap-7">
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: enterDuration,
              ease: EASE,
              delay: reduceMotion ? 0 : 0.1,
            }}
            className="glass flex items-center gap-2 rounded-full px-4 py-2 text-base font-medium text-ivory"
          >
            <span className="text-gold" aria-hidden="true">
              ✦
            </span>
            বিশ্বস্ত হজ ও উমরাহ সেবা
          </motion.span>
          <h1
            id="hero-title"
            className="font-serif text-[2.25rem] leading-[1.3] font-bold text-ivory sm:text-[2.75rem] md:text-7xl md:leading-[1.2]"
          >
            <span className="block overflow-hidden py-1">
              <motion.span
                className="block"
                initial={{ y: "110%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.9,
                  ease: EASE,
                  delay: reduceMotion ? 0 : 0.25,
                }}
              >
                পবিত্র সফরের প্রতিটি ধাপে
              </motion.span>
            </span>
            <span className="block overflow-hidden py-1">
              <motion.span
                className="text-gold-gradient block"
                initial={{ y: "110%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.9,
                  ease: EASE,
                  delay: reduceMotion ? 0 : 0.43,
                }}
              >
                আপনার বিশ্বস্ত সঙ্গী
              </motion.span>
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: enterDuration,
              ease: EASE,
              delay: reduceMotion ? 0 : 0.7,
            }}
            className="max-w-2xl text-lg leading-relaxed text-ivory md:text-2xl"
          >
            আস্থাভাজন গাইড, সুসংগঠিত যাত্রা পরিকল্পনা এবং প্রয়োজনীয় সেবায় আমরা পাশে
            আছি।
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: enterDuration,
              ease: EASE,
              delay: reduceMotion ? 0 : 0.85,
            }}
            className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
          >
            <BookingTrigger className="shimmer gold-glow flex h-14 items-center justify-center rounded-2xl bg-gold px-7 text-lg font-semibold text-night">
              বুক করুন
            </BookingTrigger>
            <a
              href="#packages"
              className="flex h-14 items-center justify-center rounded-2xl border border-gold/70 bg-night/45 px-7 text-lg font-semibold text-ivory transition-colors hover:bg-ivory/10"
            >
              প্যাকেজ দেখুন
            </a>
          </motion.div>
          <TalbiyahPlayer
            heroRef={sectionRef}
            audioAvailable={audioAvailable}
          />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 1,
            ease: EASE,
            delay: reduceMotion ? 0 : 0.5,
          }}
          className="relative mx-auto hidden w-full max-w-sm lg:block"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-t-full border border-gold/25"
          />
          <div className="gold-glow relative aspect-[3/4] overflow-hidden rounded-t-full border border-gold/50">
            <Image
              src="/images/tawaf.png"
              alt="কাবা শরীফের চারপাশে তাওয়াফরত হাজীগণ"
              fill
              sizes="384px"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent"
            />
          </div>
          <div className="glass absolute -start-10 -bottom-6 flex flex-col gap-2 rounded-2xl px-5 py-4">
            <p className="text-sm text-gold">আপনার সফরে পাশে</p>
            <div className="grid grid-cols-2 gap-x-4 text-sm font-medium text-ivory">
              {benefits.map((benefit) => (
                <span key={benefit}>· {benefit}</span>
              ))}
            </div>
          </div>
        </motion.div>
        <div className="grid grid-cols-2 gap-3 lg:hidden">
          {benefits.map((benefit, index) => (
            <div
              key={benefit}
              className={`glass rounded-2xl p-4 text-base font-semibold text-ivory ${index === 1 || index === 2 ? "bg-emerald/55" : ""}`}
            >
              {benefit}
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
