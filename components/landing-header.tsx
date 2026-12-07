"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { useEffect, useState } from "react";
import { Brand } from "@/components/landing-brand";
import { EASE } from "@/components/landing-motion";

const links = [
  ["#packages", "প্যাকেজ"],
  ["#services", "সেবাসমূহ"],
  ["#journey", "হজের ধাপ"],
  ["#guides", "গাইড"],
  ["#gallery", "গ্যালারি"],
  ["#faq", "প্রশ্নোত্তর"],
];

export default function LandingHeader({ agencyName }: { agencyName: string }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 24));

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden="true"
        className="glass-strong absolute inset-0 border-x-0 border-t-0 transition-opacity duration-500"
        style={{ opacity: scrolled || menuOpen ? 1 : 0 }}
      />
      <div className="relative mx-auto flex h-18 max-w-[1200px] items-center justify-between gap-2 px-4 md:h-20 md:gap-4 md:px-8">
        <a href="#home" aria-label={`${agencyName} — শুরুতে যান`}>
          <Brand agencyName={agencyName} />
        </a>
        <nav aria-label="প্রধান মেনু" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  className="rounded-full px-4 py-2 text-base text-ivory/85 transition-colors hover:text-gold"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="tel:+8801732548837"
            className="flex h-12 items-center gap-2 rounded-full bg-gold px-4 text-base font-semibold whitespace-nowrap text-night transition-transform hover:scale-[1.03] md:px-5"
          >
            কল করুন
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid size-12 place-items-center rounded-full border border-gold/30 text-ivory lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
          >
            <span className="text-2xl leading-none" aria-hidden="true">
              {menuOpen ? "×" : "☰"}
            </span>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-menu"
            className="star-pattern fixed inset-x-0 top-18 bottom-0 bg-night md:top-20 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <nav
              aria-label="মোবাইল মেনু"
              className="flex h-full flex-col justify-between gap-8 px-6 pt-8 pb-10"
            >
              <motion.ul
                className="flex flex-col"
                initial="hidden"
                animate="show"
                variants={{
                  hidden: {},
                  show: {
                    transition: { staggerChildren: 0.05, delayChildren: 0.05 },
                  },
                }}
              >
                {links.map(([href, label]) => (
                  <motion.li
                    key={href}
                    variants={{
                      hidden: { opacity: 0, y: 16 },
                      show: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.5, ease: EASE },
                      },
                    }}
                  >
                    <a
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-14 items-center border-b border-gold/15 font-serif text-2xl text-ivory"
                    >
                      {label}
                    </a>
                  </motion.li>
                ))}
              </motion.ul>
              <a
                href="tel:+8801732548837"
                className="flex h-14 items-center justify-center rounded-2xl border border-gold/50 text-lg font-semibold text-ivory"
              >
                01732548837
              </a>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
