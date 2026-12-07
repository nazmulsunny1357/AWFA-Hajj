export function StickyContactBar() {
  return (
    <nav
      aria-label="দ্রুত যোগাযোগ"
      className="glass-strong fixed inset-x-0 bottom-0 z-40 flex gap-3 border-x-0 border-t px-4 pt-3 pr-20 pb-[max(0.75rem,env(safe-area-inset-bottom))] font-sans md:hidden"
    >
      <a
        href="tel:+8801732548837"
        className="flex h-14 flex-1 items-center justify-center rounded-2xl border border-gold/50 text-lg font-semibold text-ivory"
      >
        কল করুন
      </a>
      <a
        href="https://wa.me/8801732548837"
        target="_blank"
        rel="noopener noreferrer"
        className="shimmer flex h-14 flex-1 items-center justify-center rounded-2xl bg-gold text-lg font-semibold text-night"
      >
        WhatsApp
      </a>
    </nav>
  );
}

export function FloatingContactButtons() {
  return (
    <div className="fixed start-6 bottom-6 z-40 hidden flex-col items-start gap-3 font-sans md:flex">
      <a
        href="https://wa.me/8801732548837"
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex h-14 items-center gap-3 rounded-full bg-gold px-5 text-lg font-semibold text-night shadow-xl"
        aria-label="WhatsApp-এ কথা বলুন"
      >
        <span
          aria-hidden="true"
          className="pulse-ring absolute inset-0 rounded-full border-2 border-gold"
        />
        WhatsApp
      </a>
      <a
        href="tel:+8801732548837"
        className="glass-strong grid size-14 place-items-center rounded-full text-gold shadow-xl transition-transform hover:scale-105"
        aria-label="কল করুন"
        title="কল করুন"
      >
        <span aria-hidden="true">☎</span>
      </a>
    </div>
  );
}
