import { StarMark } from "@/components/landing-brand";
import { CALL_PHONE_DISPLAY } from "@/components/cta/contact-info";

const items = [
  "হজ ও উমরাহ সেবা",
  "লাইসেন্স নং ০৮১৬",
  "আফতাবনগর, ঢাকা",
  `ফোন: ${CALL_PHONE_DISPLAY}`,
];

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {[...items, ...items].map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="flex items-center gap-6 px-6 md:gap-10 md:px-10"
        >
          <span className="font-serif text-lg whitespace-nowrap text-ivory md:text-xl">
            {item}
          </span>
          <StarMark className="size-5 text-gold" />
        </li>
      ))}
    </ul>
  );
}

export default function TrustMarquee() {
  return (
    <section
      id="contact-strip"
      aria-label="যোগাযোগ ও পরিচিতি"
      className="relative overflow-hidden border-y border-gold/25 bg-emerald py-5"
    >
      <div className="marquee-track flex w-max">
        <Row />
        <Row hidden />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-0 w-16 bg-gradient-to-r from-emerald to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-0 w-16 bg-gradient-to-l from-emerald to-transparent"
      />
    </section>
  );
}
