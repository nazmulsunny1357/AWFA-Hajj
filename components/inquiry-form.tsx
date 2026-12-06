"use client";

import { useState, type FormEvent } from "react";
import type { PublicGuide, PublicPackage } from "@/services/public-content";

type InquiryFormProps = {
  packages: PublicPackage[];
  guides: PublicGuide[];
};

export default function InquiryForm({ packages, guides }: InquiryFormProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const guidePreference = form.get("guidePreference");
    const payload = {
      name: String(form.get("name") ?? ""),
      phone: String(form.get("phone") ?? ""),
      packageId: String(form.get("packageId") ?? "") || undefined,
      guidePreference,
      guideId:
        guidePreference === "specific"
          ? String(form.get("guideId") ?? "") || undefined
          : undefined,
      travelers: Number(form.get("travelers") ?? 1),
      message: String(form.get("message") ?? ""),
      source: "web",
      website: String(form.get("website") ?? ""),
    };

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        success: boolean;
        error?: string;
      };

      if (!response.ok || !result.success) {
        setStatus("error");
        setMessage(result.error ?? "অনুরোধটি পাঠানো যায়নি");
        return;
      }

      setStatus("success");
      setMessage("ধন্যবাদ! আপনার অনুরোধ গ্রহণ করা হয়েছে।");
      event.currentTarget.reset();
    } catch {
      setStatus("error");
      setMessage("সংযোগে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।");
    }
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-4 rounded-3xl border border-emerald-950/10 bg-white p-5 shadow-xl shadow-emerald-950/5 sm:p-7"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-emerald-950">
          আপনার নাম
          <input
            name="name"
            required
            maxLength={100}
            className="h-12 rounded-xl border border-emerald-950/15 px-4 outline-none focus:border-emerald-700"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-emerald-950">
          মোবাইল নম্বর
          <input
            name="phone"
            required
            inputMode="tel"
            placeholder="017..."
            className="h-12 rounded-xl border border-emerald-950/15 px-4 outline-none focus:border-emerald-700"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-emerald-950">
          প্যাকেজ
          <select
            name="packageId"
            className="h-12 rounded-xl border border-emerald-950/15 px-4 outline-none focus:border-emerald-700"
            defaultValue=""
          >
            <option value="">প্যাকেজ নির্বাচন করুন</option>
            {packages.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-semibold text-emerald-950">
          যাত্রী সংখ্যা
          <input
            name="travelers"
            required
            type="number"
            min={1}
            defaultValue={1}
            className="h-12 rounded-xl border border-emerald-950/15 px-4 outline-none focus:border-emerald-700"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-emerald-950">
          গাইড পছন্দ
          <select
            name="guidePreference"
            className="h-12 rounded-xl border border-emerald-950/15 px-4 outline-none focus:border-emerald-700"
            defaultValue="any"
          >
            <option value="any">যেকোনো গাইড</option>
            <option value="specific">নির্দিষ্ট গাইড</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm font-semibold text-emerald-950">
          নির্দিষ্ট গাইড
          <select
            name="guideId"
            className="h-12 rounded-xl border border-emerald-950/15 px-4 outline-none focus:border-emerald-700"
            defaultValue=""
          >
            <option value="">গাইড নির্বাচন করুন</option>
            {guides.map((guide) => (
              <option key={guide.id} value={guide.id}>
                {guide.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="grid gap-2 text-sm font-semibold text-emerald-950">
        বার্তা
        <textarea
          name="message"
          rows={4}
          maxLength={2000}
          className="resize-y rounded-xl border border-emerald-950/15 px-4 py-3 outline-none focus:border-emerald-700"
        />
      </label>
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {message ? (
        <p
          role="status"
          className={
            status === "success"
              ? "rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              : "rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
          }
        >
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "loading"}
        className="h-12 rounded-xl bg-emerald-900 px-6 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
      >
        {status === "loading" ? "পাঠানো হচ্ছে..." : "অনুরোধ পাঠান"}
      </button>
    </form>
  );
}
