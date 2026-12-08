"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type Inquiry = {
  _id: string;
  name: string;
  phone: string;
  message: string;
  notes: string;
  travelers: number;
  source: "web" | "chat";
  status: "new" | "contacted" | "confirmed" | "cancelled";
  createdAt: string;
  guideId?: { _id?: string; name?: string } | string | null;
  packageId?: { _id?: string; title?: string } | string | null;
};
type Option = { _id: string; name?: string; title?: string };
type Query = {
  search: string;
  status: string;
  source: string;
  guide: string;
  package: string;
};

const initialQuery: Query = {
  search: "",
  status: "",
  source: "",
  guide: "",
  package: "",
};
const statusNames: Record<Inquiry["status"], string> = {
  new: "নতুন",
  contacted: "যোগাযোগ হয়েছে",
  confirmed: "নিশ্চিত",
  cancelled: "বাতিল",
};

function isInquiry(value: unknown): value is Inquiry {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item._id === "string" &&
    typeof item.name === "string" &&
    typeof item.phone === "string" &&
    typeof item.message === "string" &&
    typeof item.notes === "string" &&
    typeof item.travelers === "number" &&
    typeof item.createdAt === "string" &&
    (item.source === "web" || item.source === "chat") &&
    ["new", "contacted", "confirmed", "cancelled"].includes(String(item.status))
  );
}

function isOption(value: unknown): value is Option {
  return (
    typeof value === "object" &&
    value !== null &&
    "_id" in value &&
    typeof value._id === "string" &&
    (("name" in value && typeof value.name === "string") ||
      ("title" in value && typeof value.title === "string"))
  );
}

function itemName(item: Inquiry["guideId"] | Inquiry["packageId"]) {
  if (typeof item === "object" && item !== null) {
    if ("name" in item) return item.name ?? "—";
    if ("title" in item) return item.title ?? "—";
  }
  return "—";
}

function readError(body: unknown, fallback: string) {
  return typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
    ? body.error
    : fallback;
}

function responseData(value: unknown): unknown {
  return typeof value === "object" &&
    value !== null &&
    "data" in value &&
    typeof value.data === "object" &&
    value.data !== null
    ? value.data
    : value;
}

export default function Inquiries() {
  const [query, setQuery] = useState<Query>(initialQuery);
  const [filters, setFilters] = useState<Query>(initialQuery);
  const [items, setItems] = useState<Inquiry[]>([]);
  const [guides, setGuides] = useState<Option[]>([]);
  const [packages, setPackages] = useState<Option[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: "20",
      });
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      const response = await fetch(`/api/admin/inquiries?${params}`, {
        cache: "no-store",
      });
      const body: unknown = await response.json();
      if (!response.ok || typeof body !== "object" || body === null) {
        throw new Error(readError(body, "জিজ্ঞাসা আনা যায়নি।"));
      }
      const data = responseData(body);
      if (
        typeof data !== "object" ||
        data === null ||
        !("items" in data) ||
        !Array.isArray(data.items) ||
        !("pages" in data) ||
        typeof data.pages !== "number" ||
        !("total" in data) ||
        typeof data.total !== "number"
      ) {
        throw new Error("সার্ভার থেকে সঠিক তথ্য পাওয়া যায়নি।");
      }
      const records = data.items.filter(isInquiry);
      if (records.length !== data.items.length) {
        throw new Error("জিজ্ঞাসার তথ্য সঠিক নয়।");
      }
      setItems(records);
      setPages(Math.max(data.pages, 1));
      setTotal(data.total);
      setNotes(
        Object.fromEntries(records.map((item) => [item._id, item.notes ?? ""])),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "জিজ্ঞাসা আনা যায়নি।");
    } finally {
      setBusy(false);
    }
  }, [filters, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    let active = true;
    async function loadOptions() {
      try {
        const [guideResponse, packageResponse] = await Promise.all([
          fetch("/api/admin/guides?pageSize=100", { cache: "no-store" }),
          fetch("/api/admin/packages?pageSize=100", { cache: "no-store" }),
        ]);
        if (!guideResponse.ok || !packageResponse.ok) {
          throw new Error("গাইড ও প্যাকেজের তালিকা আনা যায়নি।");
        }
        const [guideData, packageData]: unknown[] = await Promise.all([
          guideResponse.json(),
          packageResponse.json(),
        ]);
        const guideItemsData = responseData(guideData);
        const packageItemsData = responseData(packageData);
        if (
          typeof guideItemsData !== "object" ||
          guideItemsData === null ||
          !("items" in guideItemsData) ||
          !Array.isArray(guideItemsData.items) ||
          typeof packageItemsData !== "object" ||
          packageItemsData === null ||
          !("items" in packageItemsData) ||
          !Array.isArray(packageItemsData.items)
        ) {
          throw new Error("গাইড ও প্যাকেজের তথ্য সঠিক নয়।");
        }
        if (active) {
          const guideItems = guideItemsData.items.filter(isOption);
          const packageItems = packageItemsData.items.filter(isOption);
          if (
            guideItems.length !== guideItemsData.items.length ||
            packageItems.length !== packageItemsData.items.length
          ) {
            throw new Error("গাইড ও প্যাকেজের তথ্য সঠিক নয়।");
          }
          setGuides(guideItems);
          setPackages(packageItems);
        }
      } catch (reason) {
        if (active)
          setError(
            reason instanceof Error ? reason.message : "ফিল্টার আনা যায়নি।",
          );
      }
    }
    void loadOptions();
    return () => {
      active = false;
    };
  }, []);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setFilters(query);
  }

  async function updateInquiry(
    inquiry: Inquiry,
    changes: { status?: Inquiry["status"]; notes?: string },
  ) {
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: inquiry._id, ...changes }),
      });
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(readError(body, "তথ্য সংরক্ষণ হয়নি।"));
      setNotice("তথ্য সংরক্ষণ হয়েছে।");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "তথ্য সংরক্ষণ হয়নি।");
    }
  }

  const exportParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) exportParams.set(key, value);
  });

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-emerald-700">গ্রাহক যোগাযোগ</p>
          <h1 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
            জিজ্ঞাসাসমূহ
          </h1>
        </div>
        <a
          href={`/api/admin/inquiries/export?${exportParams}`}
          className="rounded-xl border border-emerald-900 px-4 py-2.5 text-sm font-bold text-emerald-950 hover:bg-emerald-50"
        >
          CSV ডাউনলোড
        </a>
      </div>
      <form
        onSubmit={applyFilters}
        className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <label className="text-base font-semibold">
          খুঁজুন
          <input
            value={query.search}
            onChange={(event) =>
              setQuery({ ...query, search: event.target.value })
            }
            placeholder="নাম, ফোন, বার্তা বা নোট"
            className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 px-3 py-3 text-base font-normal"
          />
        </label>
        <label className="text-base font-semibold">
          অবস্থা
          <select
            value={query.status}
            onChange={(event) =>
              setQuery({ ...query, status: event.target.value })
            }
            className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 py-3 text-base font-normal"
          >
            <option value="">সব অবস্থা</option>
            {Object.entries(statusNames).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-base font-semibold">
          উৎস
          <select
            value={query.source}
            onChange={(event) =>
              setQuery({ ...query, source: event.target.value })
            }
            className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 py-3 text-base font-normal"
          >
            <option value="">সব উৎস</option>
            <option value="web">ওয়েব</option>
            <option value="chat">চ্যাট</option>
          </select>
        </label>
        <label className="text-base font-semibold">
          গাইড
          <select
            value={query.guide}
            onChange={(event) =>
              setQuery({ ...query, guide: event.target.value })
            }
            className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 py-3 text-base font-normal"
          >
            <option value="">সব গাইড</option>
            {guides.map((guide) => (
              <option key={guide._id} value={guide._id}>
                {guide.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-base font-semibold">
          প্যাকেজ
          <select
            value={query.package}
            onChange={(event) =>
              setQuery({ ...query, package: event.target.value })
            }
            className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 py-3 text-base font-normal"
          >
            <option value="">সব প্যাকেজ</option>
            {packages.map((item) => (
              <option key={item._id} value={item._id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <button className="min-h-12 self-end rounded-lg bg-emerald-900 px-4 py-3 text-base font-bold text-white">
          ফিল্টার করুন
        </button>
      </form>

      {error ? (
        <p role="alert" className="mt-4 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p
          role="status"
          className="fixed top-4 right-4 z-[70] rounded-xl bg-emerald-900 px-5 py-3 text-base font-semibold text-white shadow-xl"
        >
          {notice}
        </p>
      ) : null}
      <div className="my-4 flex items-center justify-between text-sm text-stone-600">
        <span>মোট {total}টি জিজ্ঞাসা</span>
        {busy ? <span>তথ্য আনা হচ্ছে…</span> : null}
      </div>

      <div className="space-y-3 md:hidden">
        {items.map((item) => (
          <InquiryCard
            key={item._id}
            inquiry={item}
            note={notes[item._id] ?? ""}
            onNoteChange={(value) => setNotes({ ...notes, [item._id]: value })}
            onSave={(changes) => void updateInquiry(item, changes)}
          />
        ))}
      </div>
      <div className="hidden overflow-x-auto rounded-2xl border border-stone-200 bg-white md:block">
        <table className="w-full min-w-[1050px] border-collapse text-left text-sm">
          <thead className="bg-stone-50 text-stone-600">
            <tr>
              {[
                "যোগাযোগ",
                "প্যাকেজ / গাইড",
                "যাত্রী",
                "বার্তা",
                "অবস্থা",
                "নোট",
                "তারিখ",
                "কাজ",
              ].map((heading) => (
                <th key={heading} className="px-4 py-3 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {items.map((item) => (
              <tr key={item._id} className="align-top">
                <td className="px-4 py-4">
                  <p className="font-bold">{item.name}</p>
                  <a
                    href={`tel:${item.phone}`}
                    className="text-emerald-800 underline"
                  >
                    {item.phone}
                  </a>
                </td>
                <td className="px-4 py-4">
                  {itemName(item.packageId)}
                  <p className="mt-1 text-xs text-stone-500">
                    {itemName(item.guideId)}
                  </p>
                </td>
                <td className="px-4 py-4">{item.travelers}</td>
                <td className="max-w-56 px-4 py-4 whitespace-pre-wrap">
                  {item.message || "—"}
                </td>
                <td className="px-4 py-4">
                  <StatusSelect
                    value={item.status}
                    onChange={(status) => void updateInquiry(item, { status })}
                  />
                </td>
                <td className="px-4 py-4">
                  <NoteEditor
                    value={notes[item._id] ?? ""}
                    onChange={(value) =>
                      setNotes({ ...notes, [item._id]: value })
                    }
                    onSave={() =>
                      void updateInquiry(item, { notes: notes[item._id] ?? "" })
                    }
                  />
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {new Date(item.createdAt).toLocaleDateString("bn-BD")}
                </td>
                <td className="px-4 py-4">
                  <ContactLinks inquiry={item} />
                </td>
              </tr>
            ))}
            {!items.length && !busy ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-stone-500"
                >
                  কোনো জিজ্ঞাসা পাওয়া যায়নি।
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          disabled={page <= 1 || busy}
          onClick={() => setPage((current) => Math.max(current - 1, 1))}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 disabled:opacity-50"
        >
          আগের পৃষ্ঠা
        </button>
        <span className="text-sm">
          পৃষ্ঠা {page} / {pages}
        </span>
        <button
          type="button"
          disabled={page >= pages || busy}
          onClick={() => setPage((current) => current + 1)}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 disabled:opacity-50"
        >
          পরের পৃষ্ঠা
        </button>
      </div>
    </div>
  );
}

function ContactLinks({ inquiry }: { inquiry: Inquiry }) {
  const phone = inquiry.phone.replace(/[^\d+]/g, "");
  const waPhone = phone.startsWith("+")
    ? phone.slice(1)
    : phone.startsWith("0")
      ? `880${phone.slice(1)}`
      : phone;
  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={`tel:${phone}`}
        className="rounded-lg bg-emerald-50 px-3 py-2 font-semibold text-emerald-900"
      >
        কল
      </a>
      <a
        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(`আসসালামু আলাইকুম ${inquiry.name}, আপনার হজ/উমরাহ সংক্রান্ত জিজ্ঞাসার বিষয়ে যোগাযোগ করছি।`)}`}
        target="_blank"
        rel="noreferrer"
        className="rounded-lg bg-green-50 px-3 py-2 font-semibold text-green-900"
      >
        WhatsApp
      </a>
    </div>
  );
}

function StatusSelect({
  value,
  onChange,
}: {
  value: Inquiry["status"];
  onChange: (value: Inquiry["status"]) => void;
}) {
  return (
    <select
      aria-label="জিজ্ঞাসার অবস্থা"
      value={value}
      onChange={(event) => onChange(event.target.value as Inquiry["status"])}
      className="min-h-12 rounded-lg border border-stone-300 bg-white px-3 py-3 text-base"
    >
      {Object.entries(statusNames).map(([status, label]) => (
        <option key={status} value={status}>
          {label}
        </option>
      ))}
    </select>
  );
}

function NoteEditor({
  value,
  onChange,
  onSave,
}: {
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
}) {
  return (
    <div className="min-w-40">
      <textarea
        aria-label="অভ্যন্তরীণ নোট"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={2}
        className="min-h-12 w-full rounded-lg border border-stone-300 p-3 text-base"
      />
      <button
        type="button"
        onClick={onSave}
        className="mt-1 min-h-12 rounded-lg px-3 text-sm font-bold text-emerald-800 underline"
      >
        নোট সংরক্ষণ
      </button>
    </div>
  );
}

function InquiryCard({
  inquiry,
  note,
  onNoteChange,
  onSave,
}: {
  inquiry: Inquiry;
  note: string;
  onNoteChange: (value: string) => void;
  onSave: (changes: { status?: Inquiry["status"]; notes?: string }) => void;
}) {
  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-bold">{inquiry.name}</h2>
          <a
            href={`tel:${inquiry.phone}`}
            className="text-sm text-emerald-800 underline"
          >
            {inquiry.phone}
          </a>
        </div>
        <span className="text-xs text-stone-500">
          {new Date(inquiry.createdAt).toLocaleDateString("bn-BD")}
        </span>
      </div>
      <p className="mt-3 text-sm text-stone-600">
        {itemName(inquiry.packageId)} · {itemName(inquiry.guideId)} ·{" "}
        {inquiry.travelers} জন · {inquiry.source === "chat" ? "চ্যাট" : "ওয়েব"}
      </p>
      {inquiry.message ? (
        <p className="mt-3 text-sm whitespace-pre-wrap">{inquiry.message}</p>
      ) : null}
      <div className="mt-3">
        <StatusSelect
          value={inquiry.status}
          onChange={(status) => onSave({ status })}
        />
      </div>
      <div className="mt-3">
        <NoteEditor
          value={note}
          onChange={onNoteChange}
          onSave={() => onSave({ notes: note })}
        />
      </div>
      <div className="mt-3">
        <ContactLinks inquiry={inquiry} />
      </div>
    </article>
  );
}
