"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { useEffect, useState } from "react";
import { ContactButton } from "@/components/cta/contact-button";
import { CALL_PHONE_HREF } from "@/components/cta/contact-info";
import { PhoneIcon } from "@/components/cta/icons";
import { useBookingSheet } from "@/components/inquiry-form";
import { Brand } from "@/components/landing-brand";
import { EASE } from "@/components/landing-motion";

const links = [
  ["#packages", "প্যাকেজ"],
  ["#services", "সেবাসমূহ"],
  ["#journey", "হজ্জের ধাপ"],
  ["#guides", "গাইড"],
  ["#gallery", "গ্যালারি"],
  ["#faq", "প্রশ্নোত্তর"],
];

export default function LandingHeader({ agencyName }: { agencyName: string }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const openBooking = useBookingSheet();

  useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 24));

  useEffect(() => {
    const sections = links
      .map(([href]) => document.querySelector<HTMLElement>(href))
      .filter((section): section is HTMLElement => section !== null);
    const visibleSections = new Set<HTMLElement>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const section = entry.target as HTMLElement;
          if (entry.isIntersecting) visibleSections.add(section);
          else visibleSections.delete(section);
        }
        const active = [...visibleSections].sort(
          (a, b) =>
            Math.abs(
              a.getBoundingClientRect().top - window.innerHeight * 0.35,
            ) -
            Math.abs(b.getBoundingClientRect().top - window.innerHeight * 0.35),
        )[0];
        setActiveSection(active ? `#${active.id}` : "");
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const closeOnDesktop = () => {
      if (window.matchMedia("(min-width: 48rem)").matches) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]">
      <div
        aria-hidden="true"
        className="glass-strong absolute inset-0 border-x-0 border-t-0 transition-opacity duration-500"
        style={{ opacity: scrolled || menuOpen ? 1 : 0 }}
      />
      <div className="relative mx-auto flex h-18 max-w-[1200px] items-center justify-between gap-2 pr-[calc(env(safe-area-inset-right)+0.75rem)] pl-[calc(env(safe-area-inset-left)+0.75rem)] md:h-20 md:gap-2 md:pr-[calc(env(safe-area-inset-right)+1rem)] md:pl-[calc(env(safe-area-inset-left)+1rem)] lg:gap-4 lg:pr-[calc(env(safe-area-inset-right)+2rem)] lg:pl-[calc(env(safe-area-inset-left)+2rem)]">
        <a
          href="#home"
          aria-label={`${agencyName} — শুরুতে যান`}
          className="min-w-0 flex-1 md:flex-none"
        >
          <Brand agencyName={agencyName} />
        </a>
        <nav aria-label="প্রধান মেনু" className="hidden md:block">
          <ul className="flex items-center gap-0">
            {links.map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  aria-current={activeSection === href ? "location" : undefined}
                  className={`rounded-full px-1 py-2 text-[15px] font-medium whitespace-nowrap text-ivory transition-colors hover:text-gold lg:px-3 ${activeSection === href ? "bg-gold/15 text-gold ring-1 ring-gold/40" : ""}`}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ContactButton
            variant="outline"
            href={CALL_PHONE_HREF}
            size="md"
            icon={<PhoneIcon className="size-5 shrink-0" />}
            aria-label="কল করুন"
            className="px-3 md:px-2 lg:px-4"
          >
            <span className="md:hidden">কল</span>
            <span className="hidden md:inline">কল করুন</span>
          </ContactButton>
          <div className="hidden md:block">
            <ContactButton
              variant="primary"
              size="md"
              onClick={() => openBooking()}
              className="md:px-2 lg:px-4"
            >
              বুক করুন
            </ContactButton>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/30 text-ivory md:hidden"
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
            className="star-pattern fixed inset-x-0 top-[calc(4.5rem+env(safe-area-inset-top))] bottom-0 bg-night pb-[env(safe-area-inset-bottom)] md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <nav
              aria-label="মোবাইল মেনু"
              className="flex h-full flex-col gap-8 overflow-y-auto px-6 pt-8 pb-10"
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
                      aria-current={
                        activeSection === href ? "location" : undefined
                      }
                      className={`flex min-h-14 items-center border-b border-gold/15 font-serif text-2xl ${activeSection === href ? "text-gold" : "text-ivory"}`}
                    >
                      {label}
                    </a>
                  </motion.li>
                ))}
              </motion.ul>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
