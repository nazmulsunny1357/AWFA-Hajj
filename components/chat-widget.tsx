"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PublicChatFaq } from "@/services/public-content";

type ChatMessage = { role: "bot" | "user"; text: string };

export default function ChatWidget() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [faqs, setFaqs] = useState<PublicChatFaq[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "bot", text: "আসসালামু আলাইকুম। আমি কীভাবে সাহায্য করতে পারি?" },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // This state gates browser-only widget UI until hydration completes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/public/content")
      .then((response) => response.json())
      .then(
        (result: {
          success: boolean;
          data?: { chatFaqs: PublicChatFaq[] };
        }) => {
          if (active && result.success && result.data) {
            setFaqs(result.data.chatFaqs);
          }
        },
      )
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function send(text: string) {
    const question = text.trim();
    if (!question) return;

    setMessages((current) => [...current, { role: "user", text: question }]);
    setInput("");

    const normalized = question.toLowerCase();
    const match = faqs.find((faq) =>
      [faq.question, ...faq.keywords].some((keyword) =>
        normalized.includes(keyword.toLowerCase()),
      ),
    );

    setMessages((current) => [
      ...current,
      {
        role: "bot",
        text:
          match?.answer ??
          "এই প্রশ্নের উত্তরটি এখনো সংরক্ষিত নেই। বিস্তারিত জানতে 01732548837 নম্বরে যোগাযোগ করুন।",
      },
    ]);
  }

  if (!mounted) return null;

  return (
    <>
      {open
        ? createPortal(
            <section
              aria-label="সহায়তা চ্যাট"
              className="fixed right-4 bottom-36 z-50 flex h-[min(420px,calc(100dvh-180px))] w-[min(360px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-2xl"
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
                {messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={
                      message.role === "bot"
                        ? "mr-8 rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm leading-6 text-stone-700 shadow-sm"
                        : "ml-8 rounded-2xl rounded-tr-sm bg-emerald-900 px-4 py-3 text-sm leading-6 text-white"
                    }
                  >
                    {message.text}
                  </div>
                ))}
                {loading ? (
                  <div className="animate-pulse rounded-xl bg-stone-200 px-4 py-3 text-sm text-transparent">
                    তথ্য প্রস্তুত হচ্ছে
                  </div>
                ) : null}
                <div ref={endRef} />
              </div>
              {faqs.length ? (
                <div className="flex gap-2 overflow-x-auto border-t border-stone-100 px-3 py-2">
                  {faqs.slice(0, 4).map((faq) => (
                    <button
                      key={faq.id}
                      type="button"
                      onClick={() => send(faq.question)}
                      className="shrink-0 rounded-full border border-emerald-900/15 px-3 py-1.5 text-xs text-emerald-900"
                    >
                      {faq.question}
                    </button>
                  ))}
                </div>
              ) : null}
              <form
                className="flex gap-2 border-t border-stone-100 p-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  send(input);
                }}
              >
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="আপনার প্রশ্ন লিখুন"
                  className="min-w-0 flex-1 rounded-full border border-stone-200 px-4 text-sm outline-none focus:border-emerald-700"
                />
                <button
                  type="submit"
                  className="h-10 rounded-full bg-emerald-900 px-4 text-sm font-bold text-white"
                >
                  পাঠান
                </button>
              </form>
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
        <a
          href="https://wa.me/8801732548837"
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-emerald-950 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/20 hover:bg-emerald-900"
        >
          WhatsApp-এ কথা বলুন
        </a>
      </div>
    </>
  );
}
