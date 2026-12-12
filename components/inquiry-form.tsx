"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { getBookingWhatsAppHref } from "@/components/cta/contact-info";
import { track } from "@/lib/analytics";
import type { PublicGuide, PublicPackage } from "@/services/public-content";

type BookingContextValue = {
  openBooking: (packageId?: string, guideId?: string) => void;
  isOpen: boolean;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function useBookingSheet() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBookingSheet must be used inside InquiryForm");
  }
  return context.openBooking;
}

export function useBookingSheetOpen() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBookingSheetOpen must be used inside InquiryForm");
  }
  return context.isOpen;
}

type InquiryFormProps = {
  packages: PublicPackage[];
  guides: PublicGuide[];
  children: ReactNode;
};

type BookingTriggerProps = {
  children: ReactNode;
  className: string;
  packageId?: string;
  guideId?: string;
  disabled?: boolean;
};

export function BookingTrigger({
  children,
  className,
  packageId,
  guideId,
  disabled = false,
}: BookingTriggerProps) {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("BookingTrigger must be rendered inside InquiryForm");
  }

  return (
    <button
      type="button"
      className={className}
      disabled={disabled}
      onClick={() => context.openBooking(packageId, guideId)}
    >
      {children}
    </button>
  );
}

export default function InquiryForm({
  packages,
  guides,
  children,
}: InquiryFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedPackageId, setSelectedPackageId] = useState("");
  const [isMonthlyGroup, setIsMonthlyGroup] = useState(false);
  const [guidePreference, setGuidePreference] = useState<"any" | "specific">(
    "any",
  );
  const [selectedGuideId, setSelectedGuideId] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [travelers, setTravelers] = useState(1);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const reducedMotion = useReducedMotion();

  const selectedPackage = packages.find(
    (item) => item.id === selectedPackageId,
  );
  const selectedGuide = guides.find((item) => item.id === selectedGuideId);
  const packageTitle = isMonthlyGroup
    ? "মাসিক উমরাহ গ্রুপ"
    : (selectedPackage?.title ?? "প্যাকেজ নির্বাচন করা হয়নি");
  const guideTitle =
    guidePreference === "specific" && selectedGuide
      ? selectedGuide.name
      : "যে কেউ চলবে, আপনারা ঠিক করে দিন";

  function openBooking(packageId?: string, guideId?: string) {
    setSelectedPackageId(packageId ?? "");
    setIsMonthlyGroup(false);
    setSelectedGuideId(guideId ?? "");
    setGuidePreference(guideId ? "specific" : "any");
    setName("");
    setPhone("");
    setTravelers(1);
    setStep(1);
    setStatus("idle");
    setErrorMessage("");
    setIsOpen(true);
  }

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  function continueToGuide() {
    if (
      (!selectedPackageId && !isMonthlyGroup) ||
      (typeof selectedPackage?.seatsTotal === "number" &&
        typeof selectedPackage.seatsLeft === "number" &&
        selectedPackage.seatsLeft < 1)
    ) {
      return;
    }
    setStep(2);
  }

  function continueToDetails() {
    if (
      guidePreference === "specific" &&
      (!selectedGuide || selectedGuide.isFull)
    ) {
      return;
    }
    setStep(3);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setErrorMessage("");

    const payload = {
      name,
      phone,
      packageId: selectedPackageId || undefined,
      guidePreference,
      guideId: guidePreference === "specific" ? selectedGuideId : undefined,
      travelers,
      message: isMonthlyGroup ? "নির্বাচিত: মাসিক উমরাহ গ্রুপ" : "",
      source: "web",
      website: String(new FormData(event.currentTarget).get("website") ?? ""),
    };

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result: unknown = await response.json();
      const success =
        typeof result === "object" &&
        result !== null &&
        "success" in result &&
        result.success === true;
      const responseError =
        typeof result === "object" &&
        result !== null &&
        "error" in result &&
        typeof result.error === "string"
          ? result.error
          : "অনুরোধটি পাঠানো যায়নি। আবার চেষ্টা করুন।";

      if (!response.ok || !success) {
        setStatus("error");
        setErrorMessage(responseError);
        return;
      }

      track("booking_submit");
      setStep(4);
      setStatus("idle");
    } catch {
      setStatus("error");
      setErrorMessage("সংযোগে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।");
    }
  }

  const whatsappUrl = getBookingWhatsAppHref({
    packageTitle,
    guideTitle,
    travelers,
    name,
  });

  return (
    <BookingContext.Provider value={{ openBooking, isOpen }}>
      {children}
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 md:items-center md:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setIsOpen(false);
            }}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-title"
              className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] bg-[#fbfaf6] p-5 text-stone-900 shadow-2xl md:rounded-3xl md:p-8"
              initial={{ y: reducedMotion ? 0 : 48, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: reducedMotion ? 0 : 32, opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.22,
                ease: "easeOut",
              }}
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-emerald-700">
                    {step < 4 ? `ধাপ ${step} / ৩` : "অনুরোধ সম্পন্ন"}
                  </p>
                  <h2
                    id="booking-title"
                    className="mt-1 text-2xl font-bold text-emerald-950"
                  >
                    {step === 4 ? "আমরা শীঘ্রই নিশ্চিত করব" : "বুক করুন"}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="বন্ধ করুন"
                  onClick={() => setIsOpen(false)}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-stone-100 text-xl text-stone-600 hover:bg-stone-200"
                >
                  ×
                </button>
              </div>

              {step < 4 ? (
                <div
                  className="mb-6 grid grid-cols-3 gap-2"
                  aria-label={`ধাপ ${step} / ৩`}
                >
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className={`h-1.5 rounded-full ${item <= step ? "bg-emerald-800" : "bg-emerald-950/10"}`}
                    />
                  ))}
                </div>
              ) : null}

              <form onSubmit={submit}>
                <input
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute -left-[10000px] h-px w-px overflow-hidden"
                />
                <AnimatePresence mode="wait" initial={false}>
                  {step === 1 ? (
                    <motion.div
                      key="package"
                      initial={{ opacity: 0, x: reducedMotion ? 0 : 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: reducedMotion ? 0 : -16 }}
                      transition={{ duration: reducedMotion ? 0 : 0.16 }}
                    >
                      <h3 className="mb-4 font-bold text-emerald-950">
                        প্যাকেজ অথবা মাসিক উমরাহ গ্রুপ বেছে নিন
                      </h3>
                      <div className="grid max-h-[45dvh] gap-3 overflow-y-auto pr-1">
                        {packages.map((item) => {
                          const isFull =
                            typeof item.seatsTotal === "number" &&
                            typeof item.seatsLeft === "number" &&
                            item.seatsLeft < 1;
                          const isSelected =
                            selectedPackageId === item.id && !isMonthlyGroup;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              disabled={isFull}
                              aria-pressed={isSelected}
                              onClick={() => {
                                setSelectedPackageId(item.id);
                                setIsMonthlyGroup(false);
                              }}
                              className={`rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${isSelected ? "border-emerald-800 bg-emerald-50 ring-2 ring-emerald-800/15" : "border-emerald-950/10 bg-white hover:border-emerald-700"}`}
                            >
                              <span className="flex items-center justify-between gap-3 font-bold text-emerald-950">
                                {item.title}
                                {isFull ? (
                                  <span className="text-sm text-red-700">
                                    পূর্ণ
                                  </span>
                                ) : isSelected ? (
                                  <span className="text-sm text-emerald-800">
                                    নির্বাচিত
                                  </span>
                                ) : null}
                              </span>
                              <span className="mt-1 block text-sm text-stone-600">
                                {item.type === "umrah" ? "উমরাহ" : "হজ"}
                                {typeof item.seatsTotal === "number" &&
                                typeof item.seatsLeft === "number"
                                  ? ` · ${item.seatsLeft}টি আসন`
                                  : ""}
                              </span>
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          aria-pressed={isMonthlyGroup}
                          onClick={() => {
                            setSelectedPackageId("");
                            setIsMonthlyGroup(true);
                          }}
                          className={`rounded-2xl border p-4 text-left font-bold transition ${isMonthlyGroup ? "border-emerald-800 bg-emerald-50 ring-2 ring-emerald-800/15" : "border-emerald-950/10 bg-white hover:border-emerald-700"}`}
                        >
                          মাসিক উমরাহ গ্রুপ
                          {isMonthlyGroup ? (
                            <span className="ml-2 text-sm text-emerald-800">
                              নির্বাচিত
                            </span>
                          ) : null}
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={!selectedPackageId && !isMonthlyGroup}
                        onClick={continueToGuide}
                        className="mt-6 h-12 w-full rounded-xl bg-emerald-900 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        পরবর্তী ধাপ
                      </button>
                    </motion.div>
                  ) : null}

                  {step === 2 ? (
                    <motion.div
                      key="guide"
                      initial={{ opacity: 0, x: reducedMotion ? 0 : 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: reducedMotion ? 0 : -16 }}
                      transition={{ duration: reducedMotion ? 0 : 0.16 }}
                    >
                      <h3 className="mb-4 font-bold text-emerald-950">
                        গাইড বেছে নিন
                      </h3>
                      <div className="grid max-h-[45dvh] gap-3 overflow-y-auto pr-1">
                        <button
                          type="button"
                          aria-pressed={guidePreference === "any"}
                          onClick={() => {
                            setGuidePreference("any");
                            setSelectedGuideId("");
                          }}
                          className={`rounded-2xl border p-4 text-left font-bold transition ${guidePreference === "any" ? "border-emerald-800 bg-emerald-50 ring-2 ring-emerald-800/15" : "border-emerald-950/10 bg-white hover:border-emerald-700"}`}
                        >
                          যে কেউ চলবে, আপনারা ঠিক করে দিন
                        </button>
                        {guides.map((guide) => {
                          const isSelected =
                            guidePreference === "specific" &&
                            selectedGuideId === guide.id;
                          return (
                            <button
                              key={guide.id}
                              type="button"
                              disabled={guide.isFull}
                              aria-pressed={isSelected}
                              onClick={() => {
                                setGuidePreference("specific");
                                setSelectedGuideId(guide.id);
                              }}
                              className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${isSelected ? "border-emerald-800 bg-emerald-50 ring-2 ring-emerald-800/15" : "border-emerald-950/10 bg-white hover:border-emerald-700"}`}
                            >
                              <span>
                                <span className="block font-bold text-emerald-950">
                                  {guide.name}
                                </span>
                                <span className="mt-1 block text-sm text-stone-600">
                                  {guide.role}
                                </span>
                              </span>
                              {guide.isFull ? (
                                <span className="text-sm font-bold text-red-700">
                                  পূর্ণ
                                </span>
                              ) : isSelected ? (
                                <span className="text-sm font-bold text-emerald-800">
                                  নির্বাচিত
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-6 flex gap-3">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="h-12 flex-1 rounded-xl border border-emerald-950/15 font-bold text-emerald-950"
                        >
                          পেছনে
                        </button>
                        <button
                          type="button"
                          onClick={continueToDetails}
                          className="h-12 flex-1 rounded-xl bg-emerald-900 font-bold text-white hover:bg-emerald-800"
                        >
                          পরবর্তী ধাপ
                        </button>
                      </div>
                    </motion.div>
                  ) : null}

                  {step === 3 ? (
                    <motion.div
                      key="details"
                      initial={{ opacity: 0, x: reducedMotion ? 0 : 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: reducedMotion ? 0 : -16 }}
                      transition={{ duration: reducedMotion ? 0 : 0.16 }}
                    >
                      <div className="mb-5 rounded-2xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-950">
                        <p>প্যাকেজ/গ্রুপ: {packageTitle}</p>
                        <p>গাইড: {guideTitle}</p>
                      </div>
                      <div className="grid gap-4">
                        <label className="grid gap-2 text-sm font-semibold text-emerald-950">
                          আপনার নাম
                          <input
                            name="name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            required
                            maxLength={100}
                            autoComplete="name"
                            className="h-12 rounded-xl border border-emerald-950/15 bg-white px-4 outline-none focus:border-emerald-700"
                          />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-emerald-950">
                          মোবাইল নম্বর
                          <input
                            name="phone"
                            value={phone}
                            onChange={(event) => setPhone(event.target.value)}
                            required
                            inputMode="tel"
                            autoComplete="tel"
                            maxLength={14}
                            pattern="(?:\+?88)?01[3-9][0-9]{8}"
                            placeholder="017..."
                            className="h-12 rounded-xl border border-emerald-950/15 bg-white px-4 outline-none focus:border-emerald-700"
                          />
                        </label>
                        <label className="grid gap-2 text-sm font-semibold text-emerald-950">
                          যাত্রী সংখ্যা
                          <input
                            name="travelers"
                            value={travelers}
                            onChange={(event) =>
                              setTravelers(Number(event.target.value))
                            }
                            required
                            type="number"
                            min={1}
                            max={
                              typeof selectedPackage?.seatsTotal === "number"
                                ? selectedPackage.seatsLeft || undefined
                                : undefined
                            }
                            className="h-12 rounded-xl border border-emerald-950/15 bg-white px-4 outline-none focus:border-emerald-700"
                          />
                        </label>
                      </div>
                      {errorMessage ? (
                        <p
                          role="alert"
                          className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                          {errorMessage}
                        </p>
                      ) : null}
                      <div className="mt-6 flex gap-3">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="h-12 flex-1 rounded-xl border border-emerald-950/15 font-bold text-emerald-950"
                        >
                          পেছনে
                        </button>
                        <button
                          type="submit"
                          disabled={status === "loading"}
                          className="h-12 flex-1 rounded-xl bg-emerald-900 font-bold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
                        >
                          {status === "loading"
                            ? "পাঠানো হচ্ছে..."
                            : "অনুরোধ পাঠান"}
                        </button>
                      </div>
                    </motion.div>
                  ) : null}

                  {step === 4 ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.2 }}
                    >
                      <p className="mb-6 leading-7 text-stone-600">
                        আপনার অনুরোধটি গ্রহণ করা হয়েছে। নিশ্চিত করতে চাইলে নিচের
                        যেকোনো মাধ্যমে যোগাযোগ করুন।
                      </p>
                      <div className="grid gap-3">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="grid h-12 place-items-center rounded-xl bg-emerald-950 font-bold text-white hover:bg-emerald-900"
                        >
                          WhatsApp-এ নিশ্চিত করুন
                        </a>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </form>
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </BookingContext.Provider>
  );
}
