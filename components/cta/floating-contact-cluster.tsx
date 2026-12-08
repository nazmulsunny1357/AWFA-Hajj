"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { ContactButton } from "@/components/cta/contact-button";
import { getWhatsAppHref } from "@/components/cta/contact-info";
import { ChatIcon, WhatsAppIcon } from "@/components/cta/icons";

type FloatingContactClusterProps = {
  chatOpen: boolean;
  bookingOpen: boolean;
  onToggleChat: () => void;
};

export function FloatingContactCluster({
  chatOpen,
  bookingOpen,
  onToggleChat,
}: FloatingContactClusterProps) {
  const reducedMotion = useReducedMotion();
  const [contactVisible, setContactVisible] = useState(true);

  useEffect(() => {
    const targets = document.querySelectorAll("#inquiry, footer");
    const visibleTargets = new Set<Element>();
    const observedTargets = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          observedTargets.add(entry.target);
          if (entry.isIntersecting) visibleTargets.add(entry.target);
          else visibleTargets.delete(entry.target);
        }
        if (observedTargets.size === targets.length) {
          setContactVisible(visibleTargets.size > 0);
        }
      },
      { threshold: 0 },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  if (chatOpen || bookingOpen) return null;

  return (
    <motion.div
      className="fixed right-[calc(env(safe-area-inset-right)+1rem)] bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-40 flex flex-col items-end gap-3 font-sans"
      initial={{ opacity: 0, y: reducedMotion ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.45,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <ContactButton
        variant="primary"
        size="md"
        icon={<ChatIcon className="size-5" />}
        aria-label="চ্যাট খুলুন"
        onClick={onToggleChat}
        className="border border-gold/70 shadow-lg shadow-night/20"
      >
        প্রশ্ন আছে?
      </ContactButton>
      <ContactButton
        variant="whatsapp"
        size="icon"
        href={getWhatsAppHref()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp-এ কথা বলুন"
        title="WhatsApp-এ কথা বলুন"
        aria-hidden={contactVisible}
        tabIndex={contactVisible ? -1 : undefined}
        icon={<WhatsAppIcon className="size-8" />}
        className={`group relative shadow-lg shadow-night/25 transition-opacity duration-300 ${contactVisible ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        <span className="sr-only">WhatsApp-এ কথা বলুন</span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-full mr-3 hidden rounded-lg bg-night px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-ivory opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
        >
          WhatsApp-এ কথা বলুন
        </span>
      </ContactButton>
    </motion.div>
  );
}
