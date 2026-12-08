"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBookingSheet } from "@/components/inquiry-form";
import {
  CHAT_FAQ_ACTION_TYPES,
  CHAT_FAQ_CATEGORIES,
  type ChatFaqActionType,
  type ChatFaqCategory,
} from "@/lib/chat-faq";
import type { PublicGuide, PublicPackage } from "@/services/public-content";

type ChatMessage = {
  id: string;
  role: "bot" | "user";
  text: string;
  actionType?: ChatFaqActionType;
  packages?: PublicPackage[];
  guides?: PublicGuide[];
};

type ChatMenuItem = {
  id: string;
  category: ChatFaqCategory;
  question: string;
};

const HISTORY_KEY = "awfa-chat-history-v1";
const PHONE_LINK = "tel:+8801732548837";
const WHATSAPP_LINK = "https://wa.me/8801732548837";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

function isPublicPackage(value: unknown): value is PublicPackage {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    (value.type === "hajj" || value.type === "umrah") &&
    typeof value.departure === "string" &&
    typeof value.return === "string" &&
    (value.durationDays === undefined ||
      typeof value.durationDays === "number") &&
    (value.durationText === undefined ||
      typeof value.durationText === "string") &&
    (value.hotelDistance === undefined ||
      typeof value.hotelDistance === "string") &&
    (value.flightType === "direct" || value.flightType === "transit") &&
    isStringArray(value.inclusions) &&
    (value.price === undefined || typeof value.price === "number") &&
    (value.priceNote === undefined || typeof value.priceNote === "string") &&
    typeof value.seatsTotal === "number" &&
    typeof value.seatsLeft === "number" &&
    isStringArray(value.guideIds)
  );
}

function isPublicGuide(value: unknown): value is PublicGuide {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.photo === "string" &&
    typeof value.role === "string" &&
    typeof value.bio === "string" &&
    isStringArray(value.languages) &&
    typeof value.experienceYears === "number" &&
    typeof value.tripsCount === "number" &&
    typeof value.capacity === "number" &&
    typeof value.isFull === "boolean"
  );
}

function isActionType(value: unknown): value is ChatFaqActionType {
  return CHAT_FAQ_ACTION_TYPES.some((actionType) => actionType === value);
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    (value.role !== "bot" && value.role !== "user") ||
    typeof value.text !== "string"
  ) {
    return false;
  }
  if (value.actionType !== undefined && !isActionType(value.actionType)) {
    return false;
  }
  if (
    value.packages !== undefined &&
    (!Array.isArray(value.packages) || !value.packages.every(isPublicPackage))
  ) {
    return false;
  }
  return (
    value.guides === undefined ||
    (Array.isArray(value.guides) && value.guides.every(isPublicGuide))
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function PackageCard({
  item,
  onBook,
}: {
  item: PublicPackage;
  onBook: (packageId?: string, guideId?: string) => void;
}) {
  return (
    <article className="rounded-xl border border-emerald-900/10 bg-white p-3 text-stone-700">
      <p className="text-xs font-bold text-emerald-700">
        {item.type === "hajj" ? "হজ" : "উমরাহ"}
      </p>
      <h3 className="mt-1 font-bold text-emerald-950">{item.title}</h3>
      <dl className="mt-2 space-y-1 text-xs">
        <div className="flex justify-between gap-2">
          <dt>যাত্রা</dt>
          <dd>{formatDate(item.departure)}</dd>
        </div>
        {item.durationText || item.durationDays ? (
          <div className="flex justify-between gap-2">
            <dt>সময়কাল</dt>
            <dd>{item.durationText ?? `${item.durationDays} দিন`}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-2">
          <dt>অবশিষ্ট আসন</dt>
          <dd>{item.seatsLeft}</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs leading-5">
        {item.price !== undefined
          ? `${item.price.toLocaleString("bn-BD")} টাকা`
          : "মূল্য জানতে কল করুন"}
      </p>
      {item.priceNote ? (
        <p className="mt-1 text-xs leading-5">{item.priceNote}</p>
      ) : null}
      <button
        type="button"
        disabled={item.seatsLeft < 1}
        onClick={() => onBook(item.id)}
        className="mt-3 w-full rounded-lg bg-emerald-900 px-3 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {item.seatsLeft < 1 ? "পূর্ণ" : "বুক করুন"}
      </button>
    </article>
  );
}

function GuideCard({
  item,
  onBook,
}: {
  item: PublicGuide;
  onBook: (packageId?: string, guideId?: string) => void;
}) {
  return (
    <article className="flex items-start gap-3 rounded-xl border border-emerald-900/10 bg-white p-3 text-stone-700">
      {item.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.photo}
          alt={item.name}
          className="h-12 w-12 rounded-lg object-cover"
        />
      ) : (
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-emerald-50 font-bold text-emerald-800">
          {item.name.slice(0, 1)}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-bold text-emerald-950">{item.name}</p>
        <p className="text-xs">{item.role}</p>
        {item.bio ? <p className="mt-1 text-xs leading-5">{item.bio}</p> : null}
        <button
          type="button"
          disabled={item.isFull}
          onClick={() => onBook(undefined, item.id)}
          className="mt-2 rounded-lg bg-emerald-900 px-3 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {item.isFull ? "পূর্ণ" : "বুক করুন"}
        </button>
      </div>
    </article>
  );
}

export default function ChatWidget() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuItems, setMenuItems] = useState<ChatMenuItem[]>([]);
  const [menuStatus, setMenuStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [selectedCategory, setSelectedCategory] =
    useState<ChatFaqCategory | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const openBooking = useBookingSheet();
  const selectedQuestions = selectedCategory
    ? menuItems.filter((item) => item.category === selectedCategory)
    : [];

  useEffect(() => {
    // The widget is rendered only after browser-only state is initialized.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    try {
      const saved = sessionStorage.getItem(HISTORY_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setMessages(parsed.filter(isChatMessage));
        }
      }
    } catch (error) {
      console.warn("Unable to restore chat history", error);
    }

    let active = true;
    fetch("/api/chat/menu")
      .then(async (response) => {
        const result: unknown = await response.json();
        if (!response.ok || !isRecord(result) || result.success !== true) {
          throw new Error("চ্যাটের প্রশ্নের তালিকা লোড করা যায়নি");
        }
        const data = result.data;
        if (!isRecord(data) || !Array.isArray(data.items)) {
          throw new Error("চ্যাটের প্রশ্নের তালিকা সঠিক নয়");
        }
        return data.items.filter(
          (item): item is ChatMenuItem =>
            isRecord(item) &&
            typeof item.id === "string" &&
            typeof item.question === "string" &&
            CHAT_FAQ_CATEGORIES.some((category) => category === item.category),
        );
      })
      .then((items) => {
        if (active) {
          setMenuItems(items);
          setMenuStatus("ready");
        }
      })
      .catch(() => {
        if (active) setMenuStatus("error");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(messages));
    } catch (error) {
      console.warn("Unable to save chat history", error);
    }
  }, [messages, mounted]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, selectedCategory]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || submitting) return;

    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", text: question },
    ]);
    setInput("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/chat/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: question }),
      });
      const result: unknown = await response.json();
      const data =
        isRecord(result) && result.success === true ? result.data : undefined;
      if (
        !response.ok ||
        !isRecord(data) ||
        typeof data.answer !== "string" ||
        !isActionType(data.actionType) ||
        !Array.isArray(data.packages) ||
        !data.packages.every(isPublicPackage) ||
        !Array.isArray(data.guides) ||
        !data.guides.every(isPublicGuide)
      ) {
        const message =
          isRecord(result) && typeof result.error === "string"
            ? result.error
            : "এই তথ্যটি অফিস থেকে নিশ্চিত করুন";
        setMessages((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "bot",
            text: message,
            actionType: "show_contact",
          },
        ]);
        return;
      }
      const answer = data.answer;
      const actionType = data.actionType;
      const packages = data.packages;
      const guides = data.guides;
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: answer,
          actionType,
          packages,
          guides,
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: "এই তথ্যটি অফিস থেকে নিশ্চিত করুন",
          actionType: "show_contact",
        },
      ]);
    } finally {
      setSubmitting(false);
    }
  }

  if (!mounted) return null;

  return (
    <>
      {open
        ? createPortal(
            <section
              aria-label="সহায়তা চ্যাট"
              className="fixed right-4 bottom-24 z-50 flex h-[min(620px,calc(100dvh-120px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-2xl"
            >
              <header className="flex items-center justify-between bg-emerald-900 px-4 py-3 text-white">
                <div>
                  <p className="font-bold">কাফেলা সহায়তা</p>
                  <p className="text-xs text-emerald-100">
                    নিয়মভিত্তিক প্রশ্নোত্তর
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="চ্যাট বন্ধ করুন"
                  className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"
                >
                  ×
                </button>
              </header>

              <div className="flex-1 space-y-3 overflow-y-auto bg-stone-50 p-4">
                <div className="mr-8 rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm leading-6 text-stone-700 shadow-sm">
                  আসসালামু আলাইকুম। আমি কীভাবে সাহায্য করতে পারি?
                </div>
                <div className="flex flex-wrap gap-2">
                  {CHAT_FAQ_CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={selectedCategory === category}
                      onClick={() =>
                        setSelectedCategory((current) =>
                          current === category ? null : category,
                        )
                      }
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${selectedCategory === category ? "border-emerald-900 bg-emerald-900 text-white" : "border-emerald-900/20 bg-white text-emerald-900"}`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {selectedCategory ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedQuestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={submitting}
                        onClick={() => void send(item.question)}
                        className="rounded-xl border border-emerald-900/15 bg-white px-3 py-2 text-left text-xs leading-5 text-emerald-950 disabled:opacity-50"
                      >
                        {item.question}
                      </button>
                    ))}
                    {menuStatus === "loading" ? (
                      <p className="text-xs text-stone-500">
                        প্রশ্নের তালিকা লোড হচ্ছে…
                      </p>
                    ) : null}
                    {menuStatus === "ready" && !selectedQuestions.length ? (
                      <p className="text-xs text-stone-500">
                        এই বিভাগের প্রশ্ন এখনো যোগ করা হয়নি। নিচে লিখুন।
                      </p>
                    ) : null}
                    {menuStatus === "error" ? (
                      <p role="status" className="text-xs text-red-700">
                        প্রশ্নের তালিকা লোড করা যায়নি।
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={
                      message.role === "bot"
                        ? "mr-6 space-y-2"
                        : "ml-8 rounded-2xl rounded-tr-sm bg-emerald-900 px-4 py-3 text-sm leading-6 text-white"
                    }
                  >
                    <div
                      className={
                        message.role === "bot"
                          ? "rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm leading-6 text-stone-700 shadow-sm"
                          : ""
                      }
                    >
                      {message.text}
                    </div>
                    {message.role === "bot" &&
                    message.actionType === "open_booking" ? (
                      <button
                        type="button"
                        onClick={() => openBooking()}
                        className="rounded-lg bg-emerald-900 px-3 py-2 text-xs font-bold text-white"
                      >
                        বুক করুন
                      </button>
                    ) : null}
                    {message.role === "bot" &&
                    message.actionType === "show_packages" ? (
                      message.packages?.length ? (
                        <div className="grid gap-2">
                          {message.packages.map((item) => (
                            <PackageCard
                              key={item.id}
                              item={item}
                              onBook={openBooking}
                            />
                          ))}
                        </div>
                      ) : (
                        <p className="rounded-xl bg-white px-3 py-2 text-xs text-stone-600">
                          এই সময়ে কোনো সক্রিয় প্যাকেজ প্রকাশ করা নেই।
                        </p>
                      )
                    ) : null}
                    {message.role === "bot" &&
                    message.actionType === "show_guides" ? (
                      message.guides?.length ? (
                        <div className="grid gap-2">
                          {message.guides.map((item) => (
                            <GuideCard
                              key={item.id}
                              item={item}
                              onBook={openBooking}
                            />
                          ))}
                        </div>
                      ) : (
                        <p className="rounded-xl bg-white px-3 py-2 text-xs text-stone-600">
                          বর্তমানে কোনো গাইডের তথ্য প্রকাশ করা নেই।
                        </p>
                      )
                    ) : null}
                    {message.role === "bot" &&
                    message.actionType === "show_contact" ? (
                      <div className="flex gap-2">
                        <a
                          href={PHONE_LINK}
                          className="rounded-lg bg-emerald-900 px-3 py-2 text-xs font-bold text-white"
                        >
                          কল করুন
                        </a>
                        <a
                          href={WHATSAPP_LINK}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-emerald-900/20 bg-white px-3 py-2 text-xs font-bold text-emerald-900"
                        >
                          WhatsApp
                        </a>
                      </div>
                    ) : null}
                  </div>
                ))}
                {submitting ? (
                  <p
                    role="status"
                    className="mr-8 rounded-2xl bg-white px-4 py-3 text-sm text-stone-500 shadow-sm"
                  >
                    উত্তর খোঁজা হচ্ছে…
                  </p>
                ) : null}
                <div ref={endRef} />
              </div>

              <form
                className="flex gap-2 border-t border-stone-100 p-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void send(input);
                }}
              >
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="আপনার প্রশ্ন লিখুন"
                  maxLength={200}
                  aria-label="আপনার প্রশ্ন লিখুন"
                  className="min-w-0 flex-1 rounded-full border border-stone-200 px-4 text-sm outline-none focus:border-emerald-700"
                />
                <button
                  type="submit"
                  disabled={submitting || !input.trim()}
                  className="h-10 rounded-full bg-emerald-900 px-4 text-sm font-bold text-white disabled:opacity-50"
                >
                  পাঠান
                </button>
              </form>

              <footer className="grid grid-cols-2 gap-2 border-t border-stone-100 bg-white p-3">
                <a
                  href={PHONE_LINK}
                  className="grid min-h-10 place-items-center rounded-lg bg-emerald-900 px-2 text-xs font-bold text-white"
                >
                  কল করুন
                </a>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="grid min-h-10 place-items-center rounded-lg border border-emerald-900/20 px-2 text-xs font-bold text-emerald-900"
                >
                  WhatsApp-এ কথা বলুন
                </a>
                <p className="col-span-2 text-center text-xs text-stone-500">
                  তথ্য নিশ্চিত করতে কল করুন
                </p>
              </footer>
            </section>,
            document.body,
          )
        : null}
      <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3">
        <div className="flex flex-col items-end gap-2">
          <span className="rounded-full bg-emerald-950 px-3 py-1 text-xs font-bold text-white shadow">
            প্রশ্ন আছে?
          </span>
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-label={open ? "চ্যাট বন্ধ করুন" : "চ্যাট খুলুন"}
            className="grid h-14 w-14 place-items-center rounded-full bg-emerald-900 text-2xl text-white shadow-lg shadow-emerald-950/20"
          >
            {open ? "×" : "?"}
          </button>
        </div>
      </div>
    </>
  );
}
