"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { ContactButton } from "@/components/cta/contact-button";
import { getWhatsAppHref } from "@/components/cta/contact-info";
import { ChatIcon, WhatsAppIcon } from "@/components/cta/icons";

const CHAT_LABEL_DISMISSED_KEY = "awfa-floating-chat-label-dismissed-v1";

function overlaps(left: DOMRect, right: DOMRect) {
  return (
    left.left < right.right &&
    left.right > right.left &&
    left.top < right.bottom &&
    left.bottom > right.top
  );
}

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
  const clusterRef = useRef<HTMLDivElement>(null);
  const [whatsAppHidden, setWhatsAppHidden] = useState(false);
  const [clusterHidden, setClusterHidden] = useState(false);
  const [chatLabelVisible, setChatLabelVisible] = useState(false);

  const dismissChatLabel = useCallback(() => {
    setChatLabelVisible(false);
    try {
      sessionStorage.setItem(CHAT_LABEL_DISMISSED_KEY, "true");
    } catch (error) {
      console.warn("Unable to remember floating chat label dismissal", error);
    }
  }, []);

  useEffect(() => {
    let dismissTimeout: number | undefined;
    const showTimeout = window.setTimeout(() => {
      try {
        if (sessionStorage.getItem(CHAT_LABEL_DISMISSED_KEY) === "true") return;
        setChatLabelVisible(true);
        dismissTimeout = window.setTimeout(dismissChatLabel, 4000);
      } catch (error) {
        console.warn("Unable to read floating chat label preference", error);
      }
    }, 0);

    return () => {
      window.clearTimeout(showTimeout);
      if (dismissTimeout !== undefined) window.clearTimeout(dismissTimeout);
    };
  }, [dismissChatLabel]);

  useEffect(() => {
    const contactTargets = [
      ...document.querySelectorAll("#contact-strip, #inquiry, footer"),
    ];
    const avoidanceTargets = [
      ...document.querySelectorAll(
        `#home [class*="grid-cols-2"], #packages article, #guides article,
         #gallery ul, #faq button,
         #map, [data-map], iframe[src*="maps.google"], iframe[src*="google.com/maps"]`,
      ),
    ];
    const targets = [...contactTargets, ...avoidanceTargets];
    const visibleTargets = new Set<Element>();
    const observedTargets = new Set<Element>();

    const updateVisibility = () => {
      if (observedTargets.size !== targets.length) return;

      setWhatsAppHidden(
        contactTargets.some((target) => visibleTargets.has(target)),
      );

      const clusterRect = clusterRef.current?.getBoundingClientRect();
      setClusterHidden(
        Boolean(
          clusterRect &&
          avoidanceTargets.some(
            (target) =>
              visibleTargets.has(target) &&
              overlaps(clusterRect, target.getBoundingClientRect()),
          ),
        ),
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          observedTargets.add(entry.target);
          if (entry.isIntersecting) visibleTargets.add(entry.target);
          else visibleTargets.delete(entry.target);
        }
        updateVisibility();
      },
      { threshold: 0 },
    );

    targets.forEach((target) => observer.observe(target));
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  if (chatOpen || bookingOpen) return null;

  return (
    <motion.div
      ref={clusterRef}
      aria-hidden={clusterHidden}
      inert={clusterHidden}
      className={`fixed right-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-3 font-sans ${clusterHidden ? "pointer-events-none invisible" : ""}`}
      initial={{ opacity: 0, y: reducedMotion ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.45,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="relative">
        <span
          aria-hidden="true"
          className={`floating-contact-label pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2 rounded-xl border border-gold bg-ivory px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-emerald shadow-[0_8px_24px_rgba(6,20,15,0.28)] transition-opacity duration-200 md:hidden ${chatLabelVisible ? "opacity-100" : "opacity-0"}`}
        >
          প্রশ্ন আছে?
        </span>
        <ContactButton
          variant="primary"
          size="icon"
          icon={<ChatIcon className="size-7 text-emerald" />}
          aria-label="প্রশ্ন আছে? চ্যাট খুলুন"
          onClick={() => {
            dismissChatLabel();
            onToggleChat();
          }}
          className="floating-contact-control border border-ivory bg-gold p-0 text-emerald shadow-[0_8px_24px_rgba(6,20,15,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory md:size-auto md:min-h-12 md:min-w-0 md:px-5"
        >
          <span className="sr-only md:not-sr-only">প্রশ্ন আছে?</span>
        </ContactButton>
      </div>
      <motion.div
        aria-hidden={whatsAppHidden}
        inert={whatsAppHidden}
        animate={{ opacity: whatsAppHidden ? 0 : 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.25 }}
        className={whatsAppHidden ? "pointer-events-none" : ""}
      >
        <ContactButton
          variant="whatsapp"
          size="icon"
          href={getWhatsAppHref()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp-এ কথা বলুন"
          title="WhatsApp-এ কথা বলুন"
          aria-hidden={whatsAppHidden}
          tabIndex={whatsAppHidden ? -1 : undefined}
          icon={<WhatsAppIcon className="size-7" />}
          className="floating-contact-control group relative border border-ivory shadow-[0_8px_24px_rgba(6,20,15,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
        >
          <span className="sr-only">WhatsApp-এ কথা বলুন</span>
          <span
            aria-hidden="true"
            className="floating-contact-tooltip pointer-events-none absolute right-full mr-3 hidden rounded-lg bg-night px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-ivory opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
          >
            WhatsApp-এ কথা বলুন
          </span>
        </ContactButton>
      </motion.div>
    </motion.div>
  );
}
