"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import type { AdminResource } from "@/lib/adminResources";
import {
  CHAT_FAQ_ACTION_TYPES,
  CHAT_FAQ_CATEGORIES,
  type ChatFaqCategory,
} from "@/lib/chat-faq";

type ResourceItem = Record<string, unknown> & { _id: string };
type FieldKind =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "select"
  | "date"
  | "array"
  | "json"
  | "id";
type FieldOption = { value: string; label: string };
type Field = {
  key: string;
  label: string;
  kind: FieldKind;
  optional?: boolean;
  options?: FieldOption[];
  help?: string;
};
type ResourceConfig = { title: string; singular: string; fields: Field[] };
type Draft = Record<string, string | boolean>;

const configs: Record<AdminResource, ResourceConfig> = {
  packages: {
    title: "প্যাকেজ",
    singular: "প্যাকেজ",
    fields: [
      { key: "title", label: "প্যাকেজের নাম", kind: "text" },
      {
        key: "type",
        label: "ধরন",
        kind: "select",
        options: [
          { value: "hajj", label: "হজ" },
          { value: "umrah", label: "উমরাহ" },
        ],
      },
      { key: "dates.departure", label: "যাত্রার তারিখ", kind: "date" },
      { key: "dates.return", label: "ফেরার তারিখ", kind: "date" },
      { key: "durationDays", label: "সময়কাল (দিন)", kind: "number" },
      { key: "hotelDistance", label: "হোটেলের দূরত্ব", kind: "text" },
      {
        key: "flightType",
        label: "ফ্লাইট",
        kind: "select",
        options: [
          { value: "direct", label: "সরাসরি" },
          { value: "transit", label: "ট্রানজিট" },
        ],
      },
      {
        key: "inclusions",
        label: "অন্তর্ভুক্ত সেবা (প্রতি লাইনে একটি)",
        kind: "array",
      },
      {
        key: "priceNote",
        label: "মূল্য সংক্রান্ত তথ্য",
        kind: "text",
        help: "অনুমান না করে যাচাইকৃত মূল্য বা নোট লিখুন।",
      },
      { key: "seatsTotal", label: "মোট আসন", kind: "number" },
      { key: "seatsLeft", label: "অবশিষ্ট আসন", kind: "number" },
      {
        key: "guideIds",
        label: "গাইড আইডি (প্রতি লাইনে একটি)",
        kind: "array",
        help: "গাইড ব্যবস্থাপনা থেকে রেকর্ডের আইডি নিন।",
      },
      { key: "isActive", label: "সক্রিয়", kind: "boolean" },
    ],
  },
  guides: {
    title: "গাইড",
    singular: "গাইড",
    fields: [
      { key: "name", label: "নাম", kind: "text" },
      { key: "photo", label: "ছবির URL", kind: "text", optional: true },
      { key: "role", label: "পদবি", kind: "text" },
      { key: "bio", label: "পরিচিতি", kind: "textarea" },
      { key: "languages", label: "ভাষা (প্রতি লাইনে একটি)", kind: "array" },
      { key: "experienceYears", label: "অভিজ্ঞতা (বছর)", kind: "number" },
      { key: "tripsCount", label: "সফরের সংখ্যা", kind: "number" },
      { key: "phone", label: "ফোন", kind: "text", optional: true },
      { key: "capacity", label: "সক্ষমতা", kind: "number" },
      { key: "order", label: "প্রদর্শনের ক্রম", kind: "number" },
      { key: "isActive", label: "সক্রিয়", kind: "boolean" },
    ],
  },
  members: {
    title: "সদস্য",
    singular: "সদস্য",
    fields: [
      { key: "name", label: "নাম", kind: "text" },
      { key: "phone", label: "ফোন", kind: "text" },
      { key: "email", label: "ইমেইল", kind: "text", optional: true },
      { key: "packageId", label: "প্যাকেজ আইডি", kind: "id", optional: true },
      { key: "inquiryId", label: "জিজ্ঞাসার আইডি", kind: "id", optional: true },
      {
        key: "status",
        label: "অবস্থা",
        kind: "select",
        options: [
          { value: "active", label: "সক্রিয়" },
          { value: "completed", label: "সম্পন্ন" },
          { value: "cancelled", label: "বাতিল" },
        ],
      },
    ],
  },
  gallery: {
    title: "গ্যালারি",
    singular: "ছবি",
    fields: [
      { key: "title", label: "শিরোনাম", kind: "text" },
      { key: "image", label: "ছবির URL", kind: "text" },
      { key: "alt", label: "ছবির বিকল্প বর্ণনা", kind: "text" },
      {
        key: "category",
        label: "বিভাগ",
        kind: "select",
        options: [
          { value: "hajj", label: "হজ" },
          { value: "umrah", label: "উমরাহ" },
          { value: "general", label: "সাধারণ" },
        ],
      },
      { key: "order", label: "প্রদর্শনের ক্রম", kind: "number" },
      { key: "isActive", label: "সক্রিয়", kind: "boolean" },
    ],
  },
  faqs: {
    title: "সাধারণ FAQ",
    singular: "প্রশ্নোত্তর",
    fields: [
      { key: "question", label: "প্রশ্ন", kind: "textarea" },
      { key: "answer", label: "উত্তর", kind: "textarea" },
      { key: "category", label: "বিভাগ", kind: "text" },
      { key: "order", label: "প্রদর্শনের ক্রম", kind: "number" },
      { key: "isActive", label: "সক্রিয়", kind: "boolean" },
    ],
  },
  settings: {
    title: "সেটিংস",
    singular: "সেটিং",
    fields: [
      { key: "key", label: "সেটিং কী", kind: "text" },
      {
        key: "value",
        label: "মান (JSON)",
        kind: "json",
        help: 'স্ট্রিং হলে উদ্ধৃতি চিহ্নসহ JSON লিখুন, যেমন "আওফা হজ কাফেলা"।',
      },
    ],
  },
  "chat-faqs": {
    title: "চ্যাট FAQ",
    singular: "চ্যাট FAQ",
    fields: [
      {
        key: "category",
        label: "বিভাগ",
        kind: "select",
        options: CHAT_FAQ_CATEGORIES.map((category) => ({
          value: category,
          label: category,
        })),
      },
      { key: "question", label: "প্রশ্ন", kind: "textarea" },
      { key: "answer", label: "উত্তর", kind: "textarea" },
      { key: "keywords", label: "কীওয়ার্ড (প্রতি লাইনে একটি)", kind: "array" },
      {
        key: "actionType",
        label: "কাজ",
        kind: "select",
        options: CHAT_FAQ_ACTION_TYPES.map((actionType) => ({
          value: actionType,
          label:
            actionType === "none"
              ? "কোনো কাজ নয়"
              : actionType === "show_packages"
                ? "প্যাকেজ দেখান"
                : actionType === "show_guides"
                  ? "গাইড দেখান"
                  : actionType === "open_booking"
                    ? "বুকিং খুলুন"
                    : "যোগাযোগ দেখান",
        })),
      },
      { key: "order", label: "প্রদর্শনের ক্রম", kind: "number" },
      { key: "isActive", label: "সক্রিয়", kind: "boolean" },
    ],
  },
  "unanswered-questions": {
    title: "উত্তরহীন প্রশ্ন",
    singular: "প্রশ্ন",
    fields: [
      { key: "question", label: "প্রশ্ন", kind: "textarea" },
      { key: "normalizedQuestion", label: "পরিমার্জিত প্রশ্ন", kind: "textarea" },
      {
        key: "source",
        label: "উৎস",
        kind: "select",
        options: [
          { value: "chat", label: "চ্যাট" },
          { value: "web", label: "ওয়েব" },
        ],
      },
      {
        key: "status",
        label: "অবস্থা",
        kind: "select",
        options: [
          { value: "new", label: "নতুন" },
          { value: "reviewed", label: "পর্যালোচিত" },
          { value: "answered", label: "উত্তর দেওয়া হয়েছে" },
        ],
      },
      { key: "answer", label: "উত্তর", kind: "textarea" },
    ],
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function errorText(value: unknown, fallback: string) {
  return isRecord(value) && typeof value.error === "string"
    ? value.error
    : fallback;
}

function getPath(source: Record<string, unknown>, key: string): unknown {
  return key.split(".").reduce<unknown>((value, part) => {
    return isRecord(value) ? value[part] : undefined;
  }, source);
}

function setPath(target: Record<string, unknown>, key: string, value: unknown) {
  const parts = key.split(".");
  let current = target;
  parts.forEach((part, index) => {
    if (index === parts.length - 1) {
      current[part] = value;
      return;
    }
    if (!isRecord(current[part])) current[part] = {};
    current = current[part] as Record<string, unknown>;
  });
}

function displayValue(value: unknown): string {
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  if (typeof value === "boolean") return value ? "সক্রিয়" : "নিষ্ক্রিয়";
  if (Array.isArray(value)) return value.map(displayValue).join(", ");
  if (isRecord(value)) {
    for (const key of ["title", "name", "question", "key"]) {
      if (typeof value[key] === "string") return value[key];
    }
    return JSON.stringify(value);
  }
  return "—";
}

function primaryLabel(resource: AdminResource, item: ResourceItem) {
  const keys: Record<AdminResource, string[]> = {
    packages: ["title"],
    guides: ["name"],
    members: ["name"],
    gallery: ["title"],
    faqs: ["question"],
    settings: ["key"],
    "chat-faqs": ["question"],
    "unanswered-questions": ["question"],
  };
  return (
    keys[resource]
      .map((key) => displayValue(item[key]))
      .find((value) => value !== "—") ?? item._id
  );
}

function summaryFields(resource: AdminResource, item: ResourceItem) {
  const primaryKeys: Record<AdminResource, string[]> = {
    packages: ["title"],
    guides: ["name"],
    members: ["name"],
    gallery: ["title"],
    faqs: ["question"],
    settings: ["key"],
    "chat-faqs": ["question"],
    "unanswered-questions": ["question"],
  };
  return configs[resource].fields
    .filter((field) => !primaryKeys[resource].includes(field.key))
    .map((field) => {
      const value = getPath(item, field.key);
      if (value === undefined || value === null || value === "") return null;
      const option =
        typeof value === "string"
          ? field.options?.find((entry) => entry.value === value)
          : undefined;
      const text =
        field.kind === "date" && typeof value === "string"
          ? new Intl.DateTimeFormat("bn-BD", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }).format(new Date(value))
          : (option?.label ?? displayValue(value));
      return `${field.label}: ${text.slice(0, 160)}`;
    })
    .filter((value): value is string => value !== null)
    .slice(0, 4)
    .join(" · ");
}

function draftFromItem(config: ResourceConfig, item?: ResourceItem): Draft {
  return Object.fromEntries(
    config.fields.map((field) => {
      const value = item ? getPath(item, field.key) : undefined;
      if (field.kind === "boolean") return [field.key, value === true];
      if (field.kind === "array") {
        return [
          field.key,
          Array.isArray(value) ? value.map(displayValue).join("\n") : "",
        ];
      }
      if (field.kind === "json") {
        return [
          field.key,
          value === undefined ? "null" : JSON.stringify(value, null, 2),
        ];
      }
      if (field.kind === "date" && value) {
        const date = new Date(String(value));
        return [
          field.key,
          Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10),
        ];
      }
      return [field.key, value == null ? "" : String(value)];
    }),
  );
}

function payloadFromDraft(config: ResourceConfig, draft: Draft) {
  const result: Record<string, unknown> = {};
  for (const field of config.fields) {
    const raw = draft[field.key];
    if (field.kind === "boolean") {
      setPath(result, field.key, raw === true);
      continue;
    }
    if (typeof raw !== "string" || (field.optional && raw.trim() === ""))
      continue;
    let value: unknown = raw.trim();
    if (field.kind === "number") {
      value = Number(raw);
      if (!Number.isFinite(value))
        throw new Error(`${field.label}: সঠিক সংখ্যা লিখুন।`);
    } else if (field.kind === "array") {
      value = raw
        .split(/\r?\n/)
        .map((part) => part.trim())
        .filter(Boolean);
    } else if (field.kind === "json") {
      try {
        value = JSON.parse(raw);
      } catch {
        throw new Error(`${field.label}: বৈধ JSON লিখুন।`);
      }
    } else if (field.kind === "date") {
      const parsed = new Date(`${raw}T00:00:00.000Z`);
      if (Number.isNaN(parsed.getTime())) {
        throw new Error(`${field.label}: তারিখ নির্বাচন করুন।`);
      }
      value = parsed.toISOString();
    }
    setPath(result, field.key, value);
  }
  return result;
}

export default function ResourceManager({
  resource,
}: {
  resource: AdminResource;
}) {
  const config = configs[resource];
  const [items, setItems] = useState<ResourceItem[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<ResourceItem | null | undefined>();
  const [draft, setDraft] = useState<Draft>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [faqTarget, setFaqTarget] = useState<ResourceItem | null>(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(
        `/api/admin/${resource}?page=${page}&pageSize=100`,
        {
          cache: "no-store",
        },
      );
      const body: unknown = await response.json();
      if (!response.ok || !isRecord(body)) {
        throw new Error(errorText(body, "তথ্য আনা যায়নি।"));
      }
      if (
        !Array.isArray(body.items) ||
        typeof body.pages !== "number" ||
        typeof body.total !== "number"
      ) {
        throw new Error("সার্ভার থেকে সঠিক তথ্য পাওয়া যায়নি।");
      }
      const records = body.items.filter(
        (item): item is ResourceItem =>
          isRecord(item) && typeof item._id === "string",
      );
      if (records.length !== body.items.length) {
        throw new Error("সার্ভার থেকে সঠিক তথ্য পাওয়া যায়নি।");
      }
      setItems(records);
      setPages(Math.max(body.pages, 1));
      setTotal(body.total);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "তথ্য আনা যায়নি।");
    }
  }, [page, resource]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const visibleItems = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      JSON.stringify(item).toLocaleLowerCase().includes(needle),
    );
  }, [items, search]);

  function openForm(item?: ResourceItem) {
    setEditing(item ?? null);
    setDraft(draftFromItem(config, item));
    setError("");
    setNotice("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = payloadFromDraft(config, draft);
      const response = await fetch(
        editing
          ? `/api/admin/${resource}/${editing._id}`
          : `/api/admin/${resource}`,
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(errorText(body, "তথ্য সংরক্ষণ হয়নি।"));
      setEditing(undefined);
      setNotice(`${config.singular} সংরক্ষণ হয়েছে।`);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "তথ্য সংরক্ষণ হয়নি।");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: ResourceItem) {
    if (!window.confirm(`“${primaryLabel(resource, item)}” মুছে ফেলবেন?`))
      return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/${resource}/${item._id}`, {
        method: "DELETE",
      });
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(errorText(body, "তথ্য মুছে ফেলা যায়নি।"));
      setNotice(`${config.singular} মুছে ফেলা হয়েছে।`);
      await load();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "তথ্য মুছে ফেলা যায়নি।",
      );
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-emerald-700">কনটেন্ট ব্যবস্থাপনা</p>
          <h1 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
            {config.title}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => openForm()}
          className="rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-bold text-white"
        >
          + নতুন {config.singular}
        </button>
      </div>
      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      ) : null}
      {notice ? (
        <p
          role="status"
          className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          {notice}
        </p>
      ) : null}
      {resource === "unanswered-questions" ? (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          এখানে নতুন প্রশ্নের জন্য হাতে যাচাই করা উত্তর লিখে চ্যাট FAQ তৈরি করুন।
        </p>
      ) : null}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="w-full max-w-sm text-sm font-semibold">
          তালিকায় খুঁজুন
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal"
          />
        </label>
        <span className="text-sm text-stone-600">মোট {total}টি</span>
      </div>

      <div className="space-y-3">
        {visibleItems.map((item) => {
          const answered = item.status === "answered";
          return (
            <article
              key={item._id}
              className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row">
                <div className="min-w-0">
                  <h2 className="font-bold break-words text-emerald-950">
                    {primaryLabel(resource, item)}
                  </h2>
                  <p className="mt-1 text-sm break-words text-stone-600">
                    {summaryFields(resource, item)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {resource === "unanswered-questions" && !answered ? (
                    <button
                      type="button"
                      onClick={() => setFaqTarget(item)}
                      className="rounded-lg bg-amber-100 px-3 py-2 text-sm font-bold text-amber-950 hover:bg-amber-200"
                    >
                      FAQ বানান
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => openForm(item)}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold"
                  >
                    সম্পাদনা
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(item)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-800"
                  >
                    মুছুন
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        {!visibleItems.length ? (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-600">
            এই পাতায় কোনো তথ্য নেই।
          </p>
        ) : null}
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((value) => Math.max(1, value - 1))}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 disabled:opacity-50"
        >
          আগের পৃষ্ঠা
        </button>
        <span className="text-sm">
          পৃষ্ঠা {page} / {pages}
        </span>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => setPage((value) => value + 1)}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 disabled:opacity-50"
        >
          পরের পৃষ্ঠা
        </button>
      </div>

      {editing !== undefined ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-emerald-950/60 p-3 sm:p-6">
          <form
            onSubmit={save}
            className="mx-auto my-2 max-w-3xl rounded-2xl bg-white p-5 shadow-2xl sm:my-8 sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-emerald-700">
                  {editing ? "সম্পাদনা" : "নতুন তথ্য"}
                </p>
                <h2 className="mt-1 text-xl font-bold text-emerald-950">
                  {config.singular}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(undefined)}
                className="rounded-lg border px-3 py-2 text-sm"
              >
                বন্ধ
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {config.fields.map((field) => (
                <FormField
                  key={field.key}
                  field={field}
                  value={
                    draft[field.key] ?? (field.kind === "boolean" ? false : "")
                  }
                  onChange={(value) =>
                    setDraft((current) => ({ ...current, [field.key]: value }))
                  }
                />
              ))}
            </div>
            {error ? (
              <p role="alert" className="mt-4 text-sm text-red-800">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={saving}
              className="mt-6 w-full rounded-xl bg-emerald-900 px-5 py-3 font-bold text-white disabled:opacity-60 sm:w-auto"
            >
              {saving ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
            </button>
          </form>
        </div>
      ) : null}

      {faqTarget ? (
        <FaqComposer
          item={faqTarget}
          onClose={() => setFaqTarget(null)}
          onCreated={async (message) => {
            setFaqTarget(null);
            setNotice(message);
            await load();
          }}
          onError={setError}
        />
      ) : null}
    </div>
  );
}

function FormField({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: string | boolean;
  onChange: (value: string | boolean) => void;
}) {
  const id = `field-${field.key.replaceAll(".", "-")}`;
  if (field.kind === "boolean") {
    return (
      <label
        htmlFor={id}
        className="flex items-center gap-3 rounded-xl border border-stone-200 p-3 text-sm font-semibold"
      >
        <input
          id={id}
          type="checkbox"
          checked={value === true}
          onChange={(event) => onChange(event.target.checked)}
          className="h-4 w-4 accent-emerald-900"
        />
        {field.label}
      </label>
    );
  }

  const common =
    "mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-emerald-700";
  return (
    <label
      htmlFor={id}
      className={`text-sm font-semibold ${field.kind === "textarea" || field.kind === "json" || field.kind === "array" ? "sm:col-span-2" : ""}`}
    >
      {field.label}
      {field.kind === "select" ? (
        <select
          id={id}
          required={!field.optional}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className={`${common} bg-white`}
        >
          {field.optional ? <option value="">নির্বাচন করুন</option> : null}
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.kind === "textarea" ||
        field.kind === "json" ||
        field.kind === "array" ? (
        <textarea
          id={id}
          required={!field.optional}
          rows={field.kind === "json" ? 5 : 3}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className={`${common} font-mono text-sm`}
        />
      ) : (
        <input
          id={id}
          type={
            field.kind === "number"
              ? "number"
              : field.kind === "date"
                ? "date"
                : "text"
          }
          required={!field.optional}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className={common}
        />
      )}
      {field.help ? (
        <span className="mt-1 block text-xs font-normal text-stone-500">
          {field.help}
        </span>
      ) : null}
    </label>
  );
}

function FaqComposer({
  item,
  onClose,
  onCreated,
  onError,
}: {
  item: ResourceItem;
  onClose: () => void;
  onCreated: (message: string) => Promise<void>;
  onError: (message: string) => void;
}) {
  const question = typeof item.question === "string" ? item.question : "";
  const [answer, setAnswer] = useState("");
  const [category, setCategory] =
    useState<ChatFaqCategory>("আমাদের সম্পর্কে");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    onError("");
    let createdFaq = false;
    try {
      const createResponse = await fetch("/api/admin/chat-faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          question,
          answer,
          keywords: [],
          isActive: true,
          order: 0,
          actionType: "none",
        }),
      });
      const createBody: unknown = await createResponse.json();
      if (!createResponse.ok) {
        throw new Error(errorText(createBody, "চ্যাট FAQ তৈরি করা যায়নি।"));
      }
      createdFaq = true;
      const updateResponse = await fetch(
        `/api/admin/unanswered-questions/${item._id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "answered", answer }),
        },
      );
      const updateBody: unknown = await updateResponse.json();
      if (!updateResponse.ok) {
        throw new Error(errorText(updateBody, "প্রশ্নের অবস্থা হালনাগাদ হয়নি।"));
      }
      await onCreated("চ্যাট FAQ তৈরি হয়েছে এবং প্রশ্নটি উত্তর দেওয়া হয়েছে।");
    } catch (reason) {
      const message =
        reason instanceof Error ? reason.message : "FAQ তৈরি করা যায়নি।";
      onError(
        createdFaq
          ? `চ্যাট FAQ তৈরি হয়েছে, তবে প্রশ্নের অবস্থা হালনাগাদ হয়নি: ${message}`
          : message,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-emerald-950/60 p-3 sm:p-6">
      <form
        onSubmit={submit}
        className="mx-auto my-6 max-w-xl rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-emerald-700">
              হাতে উত্তর যোগ করুন
            </p>
            <h2 className="mt-1 text-xl font-bold text-emerald-950">
              চ্যাট FAQ তৈরি
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            বন্ধ
          </button>
        </div>
        <label className="mt-5 block text-sm font-semibold">
          প্রশ্ন
          <textarea
            readOnly
            value={question}
            rows={3}
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-stone-50 p-3 font-normal"
          />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          বিভাগ
          <select
            value={category}
            onChange={(event) => {
              const nextCategory = CHAT_FAQ_CATEGORIES.find(
                (itemCategory) => itemCategory === event.target.value,
              );
              if (nextCategory) setCategory(nextCategory);
            }}
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white p-3 font-normal"
          >
            {CHAT_FAQ_CATEGORIES.map((itemCategory) => (
              <option key={itemCategory} value={itemCategory}>
                {itemCategory}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-4 block text-sm font-semibold">
          যাচাইকৃত উত্তর
          <textarea
            required
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            rows={5}
            className="mt-1.5 w-full rounded-lg border border-stone-300 p-3 font-normal"
          />
        </label>
        <p className="mt-2 text-xs text-stone-500">
          উত্তরটি চ্যাট সহকারীতে সক্রিয় হবে। নিশ্চিত তথ্য লিখুন।
        </p>
        <button
          disabled={busy}
          className="mt-5 w-full rounded-xl bg-emerald-900 px-5 py-3 font-bold text-white disabled:opacity-60"
        >
          {busy ? "তৈরি হচ্ছে…" : "চ্যাট FAQ তৈরি করুন"}
        </button>
      </form>
    </div>
  );
}
