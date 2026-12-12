"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import type { AdminResource } from "@/lib/adminResources";
import ImageUpload from "@/components/admin/ImageUpload";
import {
  CHAT_FAQ_ACTION_TYPES,
  CHAT_FAQ_CATEGORIES,
  normalizeChatText,
  type ChatFaqCategory,
} from "@/lib/chat-faq";

type ResourceItem = Record<string, unknown> & { _id: string };
type FieldKind =
  | "text"
  | "textarea"
  | "image"
  | "number"
  | "boolean"
  | "select"
  | "date"
  | "array"
  | "checkboxes"
  | "json"
  | "id";
type FieldOption = { value: string; label: string };
type Field = {
  key: string;
  label: string;
  kind: FieldKind;
  optional?: boolean;
  required?: boolean;
  options?: FieldOption[];
  help?: string;
};
type ResourceConfig = { title: string; singular: string; fields: Field[] };
type Draft = Record<string, string | boolean | string[]>;
type FieldErrors = Record<string, string>;
const reorderableResources = new Set<AdminResource>([
  "packages",
  "guides",
  "gallery",
  "faqs",
  "chat-faqs",
]);

const inclusionOptions: FieldOption[] = [
  { value: "ভিসা", label: "ভিসা" },
  { value: "বিমান টিকিট", label: "বিমান টিকিট" },
  { value: "হোটেল", label: "হোটেল" },
  { value: "যাতায়াত", label: "যাতায়াত" },
  { value: "খাবার", label: "খাবার" },
  { value: "গাইড সহায়তা", label: "গাইড সহায়তা" },
];

const configs: Record<AdminResource, ResourceConfig> = {
  packages: {
    title: "প্যাকেজ",
    singular: "প্যাকেজ",
    fields: [
      { key: "title", label: "প্যাকেজের নাম", kind: "text", required: true },
      {
        key: "type",
        label: "ধরন",
        kind: "select",
        required: true,
        options: [
          { value: "hajj", label: "হজ" },
          { value: "umrah", label: "উমরাহ" },
        ],
      },
      {
        key: "departureDate",
        label: "যাত্রার তারিখ (ঐচ্ছিক)",
        kind: "date",
        optional: true,
        help: "জানা না থাকলে ফাঁকা রাখুন, সাইটে 'তারিখ শীঘ্রই ঘোষণা' দেখাবে",
      },
      {
        key: "seatsTotal",
        label: "মোট আসন (ঐচ্ছিক)",
        kind: "number",
        optional: true,
        help: "জানা না থাকলে ফাঁকা রাখুন, সিট সীমাহীন ধরা হবে",
      },
      {
        key: "tier",
        label: "প্যাকেজের স্তর",
        kind: "select",
        optional: true,
        options: [
          { value: "economy", label: "ইকোনমি" },
          { value: "standard", label: "স্ট্যান্ডার্ড" },
          { value: "premium", label: "প্রিমিয়াম" },
          { value: "vip", label: "ভিআইপি" },
        ],
      },
      {
        key: "flightType",
        label: "ফ্লাইট",
        kind: "select",
        required: true,
        options: [
          { value: "direct", label: "সরাসরি" },
          { value: "transit", label: "ট্রানজিট" },
        ],
      },
      {
        key: "price",
        label: "মূল্য (টাকা)",
        kind: "number",
        optional: true,
      },
      {
        key: "priceNote",
        label: "মূল্য সংক্রান্ত তথ্য",
        kind: "text",
        optional: true,
        help: "অনুমান না করে যাচাইকৃত মূল্য বা নোট লিখুন।",
      },
      {
        key: "returnNote",
        label: "ফেরার তথ্য",
        kind: "textarea",
        optional: true,
      },
      {
        key: "durationText",
        label: "সময়কাল",
        kind: "text",
        optional: true,
      },
      {
        key: "durationDays",
        label: "মেয়াদ (দিন)",
        kind: "number",
        optional: true,
      },
      { key: "airline", label: "বিমান সংস্থা", kind: "text", optional: true },
      {
        key: "flightSchedule",
        label: "ফ্লাইটের সময়সূচি",
        kind: "textarea",
        optional: true,
      },
      {
        key: "makkahHotel.name",
        label: "মক্কার হোটেল",
        kind: "text",
        optional: true,
      },
      {
        key: "makkahDistance",
        label: "মক্কার হোটেলের দূরত্ব",
        kind: "text",
        optional: true,
      },
      {
        key: "madinahHotel.name",
        label: "মদিনার হোটেল",
        kind: "text",
        optional: true,
      },
      {
        key: "madinahDistance",
        label: "মদিনার হোটেলের দূরত্ব",
        kind: "text",
        optional: true,
      },
      {
        key: "minaArafatStay",
        label: "মিনা ও আরাফাতে অবস্থান",
        kind: "text",
        optional: true,
      },
      {
        key: "shiftingType",
        label: "শিফটিং ব্যবস্থা",
        kind: "select",
        optional: true,
        options: [
          { value: "shifting", label: "শিফটিং" },
          { value: "non_shifting", label: "নন-শিফটিং" },
        ],
      },
      {
        key: "meals",
        label: "খাবারের বিবরণ",
        kind: "text",
        optional: true,
      },
      {
        key: "laundry",
        label: "লন্ড্রি সুবিধা",
        kind: "select",
        optional: true,
        options: [
          { value: "true", label: "সুবিধা আছে" },
          { value: "false", label: "সুবিধা নেই" },
        ],
      },
      {
        key: "specialServices",
        label: "বিশেষ সেবা (প্রতি লাইনে একটি)",
        kind: "array",
        optional: true,
      },
      {
        key: "mealIncluded",
        label: "খাবার অন্তর্ভুক্ত",
        kind: "boolean",
        optional: true,
      },
      { key: "muallim", label: "মুয়াল্লিম", kind: "text", optional: true },
      { key: "luggage", label: "লাগেজ", kind: "text", optional: true },
      {
        key: "inclusions",
        label: "অন্তর্ভুক্ত সেবা",
        kind: "checkboxes",
        optional: true,
        options: inclusionOptions,
      },
      {
        key: "inclusionsOther",
        label: "অন্যান্য অন্তর্ভুক্ত সেবা",
        kind: "text",
        optional: true,
      },
      {
        key: "exclusions",
        label: "অন্তর্ভুক্ত নয়",
        kind: "textarea",
        optional: true,
      },
      { key: "note", label: "বি.দ্র.", kind: "textarea", optional: true },
      {
        key: "guideIds",
        label: "গাইড",
        kind: "checkboxes",
        optional: true,
      },
      {
        key: "isActive",
        label: "চালু",
        kind: "boolean",
        optional: true,
      },
    ],
  },
  guides: {
    title: "গাইড",
    singular: "গাইড",
    fields: [
      { key: "name", label: "নাম", kind: "text" },
      { key: "photo", label: "ছবি", kind: "image", optional: true },
      { key: "role", label: "পদবি", kind: "text", required: true },
      { key: "bio", label: "পরিচিতি", kind: "textarea", optional: true },
      {
        key: "languages",
        label: "ভাষা (প্রতি লাইনে একটি)",
        kind: "array",
        optional: true,
      },
      {
        key: "experienceYears",
        label: "অভিজ্ঞতা (বছর)",
        kind: "number",
        optional: true,
      },
      { key: "phone", label: "ফোন", kind: "text", optional: true },
      { key: "capacity", label: "সক্ষমতা", kind: "number", optional: true },
      { key: "isActive", label: "সক্রিয়", kind: "boolean", optional: true },
    ],
  },
  members: {
    title: "সদস্য",
    singular: "সদস্য",
    fields: [
      { key: "name", label: "নাম", kind: "text", required: true },
      { key: "phone", label: "ফোন", kind: "text", required: true },
      { key: "email", label: "ইমেইল", kind: "text", optional: true },
      {
        key: "status",
        label: "অবস্থা",
        kind: "select",
        optional: true,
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
      { key: "image", label: "ছবি", kind: "image", required: true },
      {
        key: "title",
        label: "শিরোনাম",
        kind: "text",
        optional: true,
        help: "একাধিক ছবি দিলে এই শিরোনাম সব ছবিতে প্রযোজ্য হবে।",
      },
      {
        key: "alt",
        label: "ছবির বিকল্প বর্ণনা",
        kind: "text",
        optional: true,
        help: "একাধিক ছবি দিলে এই বর্ণনা সব ছবিতে প্রযোজ্য হবে।",
      },
      {
        key: "category",
        label: "বিভাগ",
        kind: "select",
        optional: true,
        options: [
          { value: "hajj", label: "হজ" },
          { value: "umrah", label: "উমরাহ" },
          { value: "general", label: "সাধারণ" },
        ],
      },
      { key: "isActive", label: "সক্রিয়", kind: "boolean", optional: true },
    ],
  },
  faqs: {
    title: "সাধারণ FAQ",
    singular: "প্রশ্নোত্তর",
    fields: [
      { key: "question", label: "প্রশ্ন", kind: "textarea", required: true },
      { key: "answer", label: "উত্তর", kind: "textarea", required: true },
      { key: "category", label: "বিভাগ", kind: "text", optional: true },
      { key: "isActive", label: "সক্রিয়", kind: "boolean", optional: true },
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
        required: true,
        options: CHAT_FAQ_CATEGORIES.map((category) => ({
          value: category,
          label: category,
        })),
      },
      { key: "question", label: "প্রশ্ন", kind: "textarea", required: true },
      { key: "answer", label: "উত্তর", kind: "textarea", required: true },
      {
        key: "keywords",
        label: "কীওয়ার্ড (প্রতি লাইনে একটি)",
        kind: "array",
        optional: true,
      },
      {
        key: "actionType",
        label: "কাজ",
        kind: "select",
        optional: true,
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
      { key: "isActive", label: "সক্রিয়", kind: "boolean", optional: true },
    ],
  },
  "unanswered-questions": {
    title: "উত্তরহীন প্রশ্ন",
    singular: "প্রশ্ন",
    fields: [
      { key: "question", label: "প্রশ্ন", kind: "textarea", required: true },
      {
        key: "source",
        label: "উৎস",
        kind: "select",
        optional: true,
        options: [
          { value: "chat", label: "চ্যাট" },
          { value: "web", label: "ওয়েব" },
        ],
      },
      {
        key: "status",
        label: "অবস্থা",
        kind: "select",
        optional: true,
        options: [
          { value: "new", label: "নতুন" },
          { value: "reviewed", label: "পর্যালোচিত" },
          { value: "answered", label: "উত্তর দেওয়া হয়েছে" },
        ],
      },
      { key: "answer", label: "উত্তর", kind: "textarea", optional: true },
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

function dateForField(item: ResourceItem, key: string): unknown {
  if (key === "departureDate") {
    return item.departureDate ?? getPath(item, "dates.departure");
  }
  if (key === "makkahDistance") {
    return item.makkahDistance ?? getPath(item, "makkahHotel.distance");
  }
  if (key === "madinahDistance") {
    return item.madinahDistance ?? getPath(item, "madinahHotel.distance");
  }
  return getPath(item, key);
}

function packageGuideIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (typeof entry === "string") return [entry];
    if (isRecord(entry) && typeof entry._id === "string") return [entry._id];
    return [];
  });
}

function primaryLabel(resource: AdminResource, item: ResourceItem) {
  if (resource === "gallery") {
    return typeof item.title === "string" && item.title.trim()
      ? item.title
      : "ছবি";
  }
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
  if (resource === "gallery") {
    const category = configs.gallery.fields
      .find((field) => field.key === "category")
      ?.options?.find((option) => option.value === item.category)?.label;
    return category ? `বিভাগ: ${category}` : "বিভাগ নির্ধারিত নয়";
  }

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
    .filter(
      (field) =>
        !primaryKeys[resource].includes(field.key) && field.kind !== "image",
    )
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
      const inclusions = Array.isArray(item?.inclusions)
        ? item.inclusions.filter(
            (entry): entry is string => typeof entry === "string",
          )
        : [];
      const value = item
        ? field.key === "guideIds"
          ? packageGuideIds(item.guideIds)
          : field.key === "inclusionsOther"
            ? inclusions
                .filter(
                  (entry) =>
                    !inclusionOptions.some((option) => option.value === entry),
                )
                .join(", ")
            : field.key === "inclusions"
              ? inclusions.filter((entry) =>
                  inclusionOptions.some((option) => option.value === entry),
                )
              : dateForField(item, field.key)
        : undefined;
      if (field.kind === "boolean") {
        return [
          field.key,
          value === undefined
            ? field.key === "isActive" && config.title === "প্যাকেজ"
            : value === true,
        ];
      }
      if (field.kind === "checkboxes") {
        return [
          field.key,
          Array.isArray(value)
            ? value.map(displayValue)
            : field.key === "inclusions"
              ? inclusionOptions.map((option) => option.value)
              : [],
        ];
      }
      if (value === undefined && field.key === "inclusionsOther") {
        return [field.key, ""];
      }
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

function payloadFromDraft(
  config: ResourceConfig,
  draft: Draft,
  resource: AdminResource,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const field of config.fields) {
    if (field.key === "inclusionsOther") continue;
    const raw = draft[field.key];
    if (field.key === "laundry") {
      if (raw === "true" || raw === "false") {
        setPath(result, field.key, raw === "true");
      } else if (resource === "packages") {
        setPath(result, field.key, "");
      }
      continue;
    }
    if (field.kind === "boolean") {
      setPath(result, field.key, raw === true);
      continue;
    }
    if (field.kind === "checkboxes") {
      setPath(result, field.key, Array.isArray(raw) ? raw : []);
      continue;
    }
    if (field.kind === "image") {
      if (typeof raw === "string") setPath(result, field.key, raw.trim());
      continue;
    }
    if (typeof raw !== "string") continue;
    if (field.optional && raw.trim() === "") {
      if (
        resource === "packages" &&
        (field.key === "departureDate" || field.key === "seatsTotal")
      ) {
        setPath(result, field.key, "");
      } else if (
        resource === "packages" &&
        [
          "tier",
          "durationDays",
          "makkahDistance",
          "madinahDistance",
          "minaArafatStay",
          "shiftingType",
          "meals",
        ].includes(field.key)
      ) {
        setPath(result, field.key, "");
      } else if (resource === "packages" && field.key === "specialServices") {
        setPath(result, field.key, []);
      }
      continue;
    }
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
  if (
    typeof draft.inclusionsOther === "string" &&
    draft.inclusionsOther.trim()
  ) {
    const current = Array.isArray(result.inclusions) ? result.inclusions : [];
    result.inclusions = [...current, draft.inclusionsOther.trim()];
  }
  if (
    resource === "unanswered-questions" &&
    typeof result.question === "string"
  ) {
    result.normalizedQuestion = normalizeChatText(result.question);
  }
  return result;
}

function validateDraft(config: ResourceConfig, draft: Draft): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of config.fields) {
    const value = draft[field.key];
    const hasValue = Array.isArray(value)
      ? value.length > 0
      : typeof value === "string" && value.trim() !== "";
    if (
      (field.required ?? (!field.optional && field.kind !== "boolean")) &&
      !hasValue
    ) {
      errors[field.key] = `${field.label} দিতে হবে।`;
      continue;
    }
    if (typeof value !== "string") continue;
    if (value.trim() === "") continue;
    if (field.kind === "number" && !Number.isFinite(Number(value))) {
      errors[field.key] = "সঠিক সংখ্যা লিখুন।";
    } else if (
      field.kind === "number" &&
      ((["seatsTotal", "durationDays"].includes(field.key) &&
        (!Number.isInteger(Number(value)) ||
          Number(value) < (field.key === "durationDays" ? 1 : 0))) ||
        (field.key === "price" && Number(value) < 0))
    ) {
      errors[field.key] =
        field.key === "price"
          ? "মূল্য শূন্যের কম হতে পারবে না।"
          : field.key === "durationDays"
            ? "১ বা তার বেশি পূর্ণসংখ্যা লিখুন।"
            : "শূন্য বা তার বেশি পূর্ণসংখ্যা লিখুন।";
    } else if (
      field.kind === "date" &&
      Number.isNaN(new Date(value).getTime())
    ) {
      errors[field.key] = "সঠিক তারিখ নির্বাচন করুন।";
    } else if (field.kind === "json") {
      try {
        JSON.parse(value);
      } catch {
        errors[field.key] = "বৈধ JSON লিখুন।";
      }
    } else if (
      field.key === "email" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      errors[field.key] = "সঠিক ইমেইল লিখুন।";
    }
  }
  return errors;
}

function packageDate(item: ResourceItem): string {
  const raw = item.departureDate ?? getPath(item, "dates.departure");
  if (typeof raw !== "string" && !(raw instanceof Date))
    return "তারিখ শীঘ্রই ঘোষণা";
  const date = new Date(raw);
  return Number.isNaN(date.getTime())
    ? "তারিখ শীঘ্রই ঘোষণা"
    : new Intl.DateTimeFormat("bn-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
}

function packageDateValue(item: ResourceItem): number {
  const raw = item.departureDate ?? getPath(item, "dates.departure");
  if (typeof raw !== "string" && !(raw instanceof Date))
    return Number.MAX_SAFE_INTEGER;
  const timestamp = new Date(raw).getTime();
  return Number.isNaN(timestamp) ? Number.MAX_SAFE_INTEGER : timestamp;
}

function packageSeatsLeft(item: ResourceItem): number | undefined {
  if (typeof item.seatsTotal !== "number") return undefined;
  return typeof item.seatsLeft === "number" ? item.seatsLeft : item.seatsTotal;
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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [guideOptions, setGuideOptions] = useState<FieldOption[]>([]);
  const [faqTarget, setFaqTarget] = useState<ResourceItem | null>(null);
  const [galleryUploadState, setGalleryUploadState] = useState<
    "idle" | "uploading" | "failed" | "complete"
  >("idle");
  const [createdGalleryUrls, setCreatedGalleryUrls] = useState<Set<string>>(
    () => new Set(),
  );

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
      const data = isRecord(body.data) ? body.data : body;
      if (
        !Array.isArray(data.items) ||
        typeof data.pages !== "number" ||
        typeof data.total !== "number"
      ) {
        throw new Error("সার্ভার থেকে সঠিক তথ্য পাওয়া যায়নি।");
      }
      const records = data.items.filter(
        (item): item is ResourceItem =>
          isRecord(item) && typeof item._id === "string",
      );
      if (records.length !== data.items.length) {
        throw new Error("সার্ভার থেকে সঠিক তথ্য পাওয়া যায়নি।");
      }
      setItems(records);
      setPages(Math.max(data.pages, 1));
      setTotal(data.total);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "তথ্য আনা যায়নি।");
    }
  }, [page, resource]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (resource !== "packages") return;
    let active = true;
    void fetch("/api/admin/guides?page=1&pageSize=100", {
      cache: "no-store",
    })
      .then(async (response) => {
        const body: unknown = await response.json();
        if (!response.ok || !isRecord(body)) {
          throw new Error(errorText(body, "গাইডের তালিকা আনা যায়নি।"));
        }
        const data = isRecord(body.data) ? body.data : body;
        if (!Array.isArray(data.items)) {
          throw new Error("গাইডের তালিকা সঠিক নয়।");
        }
        const options = data.items
          .filter(
            (item): item is ResourceItem =>
              isRecord(item) &&
              typeof item._id === "string" &&
              item.isActive === true &&
              typeof item.name === "string",
          )
          .map((item) => ({ value: item._id, label: item.name as string }));
        if (active) setGuideOptions(options);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : "গাইডের তালিকা আনা যায়নি।",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [resource]);

  const visibleItems = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase();
    const filtered = !needle
      ? items
      : items.filter((item) =>
          JSON.stringify(item).toLocaleLowerCase().includes(needle),
        );
    if (!reorderableResources.has(resource)) return filtered;
    return [...filtered].sort((first, second) => {
      const firstOrder = typeof first.order === "number" ? first.order : 0;
      const secondOrder = typeof second.order === "number" ? second.order : 0;
      return (
        firstOrder - secondOrder ||
        (resource === "packages"
          ? packageDateValue(first) - packageDateValue(second)
          : 0)
      );
    });
  }, [items, resource, search]);

  function openForm(item?: ResourceItem) {
    setEditing(item ?? null);
    setDraft(draftFromItem(config, item));
    setFieldErrors({});
    setError("");
    setNotice("");
    setGalleryUploadState("idle");
    setCreatedGalleryUrls(new Set());
  }

  function copyPackage(item: ResourceItem) {
    const copied = draftFromItem(config, item);
    copied.title = `${String(copied.title || item.title)} (কপি)`;
    copied.isActive = true;
    setEditing(null);
    setDraft(copied);
    setFieldErrors({});
    setError("");
    setNotice("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateDraft(config, draft);
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = payloadFromDraft(config, draft, resource);
      if (resource === "gallery" && !editing) {
        if (galleryUploadState !== "complete") {
          throw new Error(
            galleryUploadState === "failed"
              ? "ব্যর্থ ছবিগুলো আবার আপলোড করুন।"
              : "ছবি আপলোড সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন।",
          );
        }
        const imageUrls = Array.isArray(draft.image) ? draft.image : [];
        const title = typeof draft.title === "string" ? draft.title.trim() : "";
        const alt = typeof draft.alt === "string" ? draft.alt.trim() : "";
        const category =
          typeof draft.category === "string" ? draft.category : "general";
        const lastOrder = items.reduce(
          (highest, item) =>
            typeof item.order === "number"
              ? Math.max(highest, item.order)
              : highest,
          -1,
        );
        const failedImages: string[] = [];
        for (const [index, image] of imageUrls.entries()) {
          if (createdGalleryUrls.has(image)) continue;
          try {
            let response: Response;
            try {
              response = await fetch(`/api/admin/${resource}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  image,
                  title,
                  alt,
                  category,
                  isActive: draft.isActive === true,
                  order: lastOrder + index + 1,
                }),
              });
            } catch {
              throw new Error("ছবি সংরক্ষণে ইন্টারনেট সংযোগে সমস্যা হয়েছে।");
            }
            let body: unknown;
            try {
              body = await response.json();
            } catch {
              throw new Error("সার্ভার থেকে সঠিক উত্তর পাওয়া যায়নি।");
            }
            if (!response.ok) {
              throw new Error(errorText(body, "ছবি সংরক্ষণ হয়নি।"));
            }
            setCreatedGalleryUrls((current) => new Set(current).add(image));
          } catch (reason) {
            failedImages.push(
              reason instanceof Error ? reason.message : "ছবি সংরক্ষণ হয়নি।",
            );
          }
        }
        if (failedImages.length) {
          throw new Error(
            `${failedImages.length.toLocaleString("bn-BD")}টি ছবি সংরক্ষণ হয়নি। ${failedImages[0]} আবার সংরক্ষণ করুন।`,
          );
        }
        setEditing(undefined);
        setFieldErrors({});
        setNotice(
          `${imageUrls.length.toLocaleString("bn-BD")}টি ছবি সংরক্ষণ হয়েছে।`,
        );
        await load();
        return;
      }
      if (resource === "gallery" && editing) {
        payload.title =
          typeof draft.title === "string" ? draft.title.trim() : "";
        payload.alt = typeof draft.alt === "string" ? draft.alt.trim() : "";
      }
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
      setFieldErrors({});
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

  async function togglePackageActive(item: ResourceItem) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/packages/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: item.isActive !== true }),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        throw new Error(errorText(body, "প্যাকেজের অবস্থা বদলানো যায়নি।"));
      }
      setNotice(
        item.isActive === true
          ? "প্যাকেজ বন্ধ করা হয়েছে।"
          : "প্যাকেজ চালু করা হয়েছে।",
      );
      await load();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "প্যাকেজের অবস্থা বদলানো যায়নি।",
      );
    }
  }

  async function toggleGalleryActive(item: ResourceItem) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/gallery/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: item.isActive !== true }),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        throw new Error(errorText(body, "ছবির দৃশ্যমানতা বদলানো যায়নি।"));
      }
      setNotice(
        item.isActive === true
          ? "ছবিটি লুকানো হয়েছে।"
          : "ছবিটি প্রকাশ করা হয়েছে।",
      );
      await load();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "ছবির দৃশ্যমানতা বদলানো যায়নি।",
      );
    }
  }

  async function moveItem(item: ResourceItem, direction: -1 | 1) {
    if (search.trim()) return;
    const from = visibleItems.findIndex((entry) => entry._id === item._id);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= visibleItems.length) return;
    const reordered = [...visibleItems];
    [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resource,
          ids: reordered.map((entry) => entry._id),
          offset: (page - 1) * 100,
        }),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        throw new Error(errorText(body, "প্যাকেজের ক্রম বদলানো যায়নি।"));
      }
      setNotice("প্যাকেজের ক্রম বদলানো হয়েছে।");
      await load();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "প্যাকেজের ক্রম বদলানো যায়নি।",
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
          className="min-h-12 rounded-xl bg-emerald-900 px-5 py-3 text-base font-bold text-white"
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
          className="fixed top-4 right-4 z-[70] rounded-xl bg-emerald-900 px-5 py-3 text-base font-semibold text-white shadow-xl"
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
            className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 py-3 font-normal"
          />
        </label>
        <span className="text-sm text-stone-600">মোট {total}টি</span>
      </div>

      <div className="grid w-full grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {visibleItems.map((item) => {
          const answered = item.status === "answered";
          const packageSeats = packageSeatsLeft(item);
          return (
            <article
              key={item._id}
              className="flex min-w-0 flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"
            >
              {resource === "gallery" && typeof item.image === "string" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image}
                  alt={
                    typeof item.alt === "string" && item.alt
                      ? item.alt
                      : typeof item.title === "string" && item.title
                        ? item.title
                        : "আওফা হজ্জ কাফেলা গ্যালারি ছবি"
                  }
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
              ) : null}
              <div className="min-w-0">
                <h2 className="font-bold break-words text-emerald-950">
                  {primaryLabel(resource, item)}
                </h2>
                {resource === "packages" ? (
                  <p className="mt-1 text-sm break-words text-stone-600">
                    {packageDate(item)} ·{" "}
                    {packageSeats === undefined
                      ? "সিট সীমাহীন"
                      : `বাকি আসন: ${packageSeats.toLocaleString("bn-BD")}টি`}
                  </p>
                ) : (
                  <p className="mt-1 text-sm break-words text-stone-600">
                    {summaryFields(resource, item)}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {reorderableResources.has(resource) && !search.trim() ? (
                  <>
                    <button
                      type="button"
                      aria-label="উপরে সরান"
                      disabled={visibleItems[0]?._id === item._id}
                      onClick={() => void moveItem(item, -1)}
                      className="min-h-11 rounded-lg border border-stone-300 px-3 py-2 text-lg font-bold disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label="নিচে সরান"
                      disabled={
                        visibleItems[visibleItems.length - 1]?._id === item._id
                      }
                      onClick={() => void moveItem(item, 1)}
                      className="min-h-11 rounded-lg border border-stone-300 px-3 py-2 text-lg font-bold disabled:opacity-40"
                    >
                      ↓
                    </button>
                  </>
                ) : null}
                {resource === "gallery" ? (
                  <button
                    type="button"
                    onClick={() => void toggleGalleryActive(item)}
                    className={`min-h-11 rounded-lg px-3 py-2 text-sm font-bold ${
                      item.isActive === true
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {item.isActive === true ? "দেখা যাচ্ছে" : "লুকানো"}
                  </button>
                ) : null}
                {resource === "packages" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void togglePackageActive(item)}
                      className={`min-h-11 rounded-lg px-3 py-2 text-sm font-bold ${
                        item.isActive === true
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {item.isActive === true ? "চালু" : "বন্ধ"}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyPackage(item)}
                      className="min-h-11 rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold"
                    >
                      কপি করুন
                    </button>
                  </>
                ) : null}
                {resource === "unanswered-questions" && !answered ? (
                  <button
                    type="button"
                    onClick={() => setFaqTarget(item)}
                    className="min-h-11 rounded-lg bg-amber-100 px-3 py-2 text-sm font-bold text-amber-950 hover:bg-amber-200"
                  >
                    FAQ বানান
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => openForm(item)}
                  className="min-h-11 rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold"
                >
                  সম্পাদনা
                </button>
                <button
                  type="button"
                  onClick={() => void remove(item)}
                  className="min-h-11 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-800"
                >
                  মুছুন
                </button>
              </div>
            </article>
          );
        })}
        {!visibleItems.length ? (
          <p className="col-span-full rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-600">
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
            className="mx-auto my-2 max-h-[calc(100dvh-1rem)] max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:my-8 sm:max-h-[calc(100dvh-4rem)] sm:p-7"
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
              {config.fields
                .filter((field) => !field.optional)
                .map((field) => (
                  <FormField
                    key={field.key}
                    field={field}
                    value={
                      field.key === "image" &&
                      resource === "gallery" &&
                      !editing
                        ? Array.isArray(draft.image)
                          ? draft.image
                          : []
                        : (draft[field.key] ??
                          (field.kind === "boolean" ? false : ""))
                    }
                    error={fieldErrors[field.key]}
                    multiple={
                      field.kind === "image" &&
                      resource === "gallery" &&
                      !editing
                    }
                    onUploadStatusChange={
                      field.key === "image" &&
                      resource === "gallery" &&
                      !editing
                        ? setGalleryUploadState
                        : undefined
                    }
                    options={
                      field.key === "guideIds" ? guideOptions : undefined
                    }
                    onChange={(value) => {
                      setDraft((current) => ({
                        ...current,
                        [field.key]: value,
                      }));
                      setFieldErrors((current) => {
                        const next = { ...current };
                        delete next[field.key];
                        return next;
                      });
                    }}
                  />
                ))}
            </div>
            <details className="mt-5 rounded-xl border border-stone-200">
              <summary className="min-h-12 cursor-pointer px-4 py-3 font-semibold text-emerald-950">
                আরও তথ্য (ঐচ্ছিক)
              </summary>
              <div className="grid gap-4 border-t border-stone-200 p-4 sm:grid-cols-2">
                {config.fields
                  .filter((field) => field.optional)
                  .map((field) => (
                    <FormField
                      key={field.key}
                      field={field}
                      value={
                        draft[field.key] ??
                        (field.kind === "boolean"
                          ? false
                          : field.kind === "checkboxes"
                            ? []
                            : "")
                      }
                      error={fieldErrors[field.key]}
                      multiple={
                        field.kind === "image" &&
                        resource === "gallery" &&
                        !editing
                      }
                      onUploadStatusChange={
                        field.key === "image" &&
                        resource === "gallery" &&
                        !editing
                          ? setGalleryUploadState
                          : undefined
                      }
                      options={
                        field.key === "guideIds" ? guideOptions : undefined
                      }
                      onChange={(value) => {
                        setDraft((current) => ({
                          ...current,
                          [field.key]: value,
                        }));
                        setFieldErrors((current) => {
                          const next = { ...current };
                          delete next[field.key];
                          return next;
                        });
                      }}
                    />
                  ))}
              </div>
            </details>
            {error ? (
              <p role="alert" className="mt-4 text-sm text-red-800">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={saving}
              className="mt-6 min-h-14 w-full rounded-xl bg-emerald-900 px-6 py-4 text-lg font-bold text-white disabled:opacity-60"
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
  error,
  multiple = false,
  onUploadStatusChange,
  options,
  onChange,
}: {
  field: Field;
  value: string | boolean | string[];
  error?: string;
  multiple?: boolean;
  onUploadStatusChange?: (
    status: "idle" | "uploading" | "failed" | "complete",
  ) => void;
  options?: FieldOption[];
  onChange: (value: string | boolean | string[]) => void;
}) {
  const id = `field-${field.key.replaceAll(".", "-")}`;
  const required =
    field.required ?? (!field.optional && field.kind !== "boolean");
  if (field.kind === "image") {
    return (
      <div className="sm:col-span-2">
        <p className="mb-2 text-base font-semibold">
          {field.label}
          {required ? <span className="ml-1 text-red-600">*</span> : null}
        </p>
        {multiple ? (
          <ImageUpload
            multiple
            value={Array.isArray(value) ? value : []}
            onChange={(images) => onChange(images)}
            onStatusChange={onUploadStatusChange}
          />
        ) : (
          <ImageUpload
            value={typeof value === "string" ? value : ""}
            onChange={(image) => onChange(image)}
          />
        )}
        {error ? (
          <p role="alert" className="mt-1 text-sm font-normal text-red-700">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
  if (field.kind === "boolean") {
    return (
      <label
        htmlFor={id}
        className="flex min-h-12 items-center gap-3 rounded-xl border border-stone-200 p-3 text-base font-semibold"
      >
        <input
          id={id}
          type="checkbox"
          checked={value === true}
          onChange={(event) => onChange(event.target.checked)}
          className="size-6 accent-emerald-900"
        />
        {field.label}
      </label>
    );
  }

  const common = `mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 px-3 py-3 text-base font-normal outline-none focus:border-emerald-700 ${error ? "border-red-600" : ""}`;
  if (field.kind === "checkboxes") {
    const selected = Array.isArray(value) ? value : [];
    return (
      <fieldset className="text-base font-semibold">
        <legend>
          {field.label}
          {required ? <span className="ml-1 text-red-600">*</span> : null}
        </legend>
        <div className="mt-2 space-y-2">
          {(options ?? field.options ?? []).map((option) => (
            <label
              key={option.value}
              className="flex min-h-12 items-center gap-3 rounded-lg border border-stone-200 px-3 py-2 font-normal"
            >
              <input
                type="checkbox"
                checked={selected.includes(option.value)}
                onChange={(event) =>
                  onChange(
                    event.target.checked
                      ? [...selected, option.value]
                      : selected.filter((entry) => entry !== option.value),
                  )
                }
                className="size-6 accent-emerald-900"
              />
              {option.label}
            </label>
          ))}
          {!(options ?? field.options ?? []).length ? (
            <p className="rounded-lg bg-stone-50 p-3 text-sm font-normal text-stone-600">
              সক্রিয় গাইড নেই।
            </p>
          ) : null}
        </div>
        {error ? (
          <span
            role="alert"
            className="mt-1 block text-sm font-normal text-red-700"
          >
            {error}
          </span>
        ) : null}
      </fieldset>
    );
  }

  return (
    <div
      className={`text-base font-semibold ${field.kind === "textarea" || field.kind === "json" || field.kind === "array" ? "sm:col-span-2" : ""}`}
    >
      <label htmlFor={id}>
        {field.label}
        {required ? <span className="ml-1 text-red-600">*</span> : null}
      </label>
      {field.kind === "select" ? (
        <select
          id={id}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${common} bg-white`}
        >
          <option value="">নির্বাচন করুন</option>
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
          rows={field.kind === "json" ? 5 : 3}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${common} ${field.kind === "json" ? "font-mono" : ""}`}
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
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={common}
        />
      )}
      {field.help ? (
        <span className="mt-1 block text-sm font-normal text-stone-600">
          {field.help}
        </span>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-sm font-normal text-red-700"
        >
          {error}
        </p>
      ) : null}
    </div>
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
  const [answerError, setAnswerError] = useState("");
  const [category, setCategory] = useState<ChatFaqCategory>("আমাদের সম্পর্কে");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answer.trim()) {
      setAnswerError("যাচাইকৃত উত্তর দিতে হবে।");
      return;
    }
    setAnswerError("");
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
        <label className="mt-5 block text-base font-semibold">
          প্রশ্ন<span className="ml-1 text-red-600">*</span>
          <textarea
            readOnly
            value={question}
            rows={3}
            className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-stone-50 p-3 text-base font-normal"
          />
        </label>
        <label className="mt-4 block text-base font-semibold">
          বিভাগ<span className="ml-1 text-red-600">*</span>
          <select
            value={category}
            onChange={(event) => {
              const nextCategory = CHAT_FAQ_CATEGORIES.find(
                (itemCategory) => itemCategory === event.target.value,
              );
              if (nextCategory) setCategory(nextCategory);
            }}
            className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white p-3 text-base font-normal"
          >
            {CHAT_FAQ_CATEGORIES.map((itemCategory) => (
              <option key={itemCategory} value={itemCategory}>
                {itemCategory}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-4 block text-base font-semibold">
          যাচাইকৃত উত্তর<span className="ml-1 text-red-600">*</span>
          <textarea
            value={answer}
            onChange={(event) => {
              setAnswer(event.target.value);
              if (event.target.value.trim()) setAnswerError("");
            }}
            rows={5}
            aria-invalid={Boolean(answerError)}
            className={`mt-1.5 min-h-12 w-full rounded-lg border p-3 text-base font-normal ${
              answerError ? "border-red-600" : "border-stone-300"
            }`}
          />
        </label>
        {answerError ? (
          <p role="alert" className="mt-1 text-sm text-red-700">
            {answerError}
          </p>
        ) : null}
        <p className="mt-2 text-xs text-stone-500">
          উত্তরটি চ্যাট সহকারীতে সক্রিয় হবে। নিশ্চিত তথ্য লিখুন।
        </p>
        <button
          disabled={busy}
          className="mt-5 min-h-14 w-full rounded-xl bg-emerald-900 px-5 py-4 text-lg font-bold text-white disabled:opacity-60"
        >
          {busy ? "তৈরি হচ্ছে…" : "চ্যাট FAQ তৈরি করুন"}
        </button>
      </form>
    </div>
  );
}
