import { z } from "zod";
import type { Model } from "mongoose";
import { ok, badRequest } from "@/lib/apiResponse";
import { conflictResponse, notFoundResponse } from "@/lib/adminApi";
import { connectToDatabase } from "@/lib/db";
import ChatFaq from "@/models/chat-faq";
import Faq from "@/models/faq";
import GalleryItem from "@/models/gallery-item";
import Guide from "@/models/guide";
import Member from "@/models/member";
import Package from "@/models/package";
import SiteSetting from "@/models/site-setting";
import UnansweredQuestion from "@/models/unanswered-question";
import { chatFaqSchema } from "@/validators/chat-faq";
import {
  chatFaqUpdateSchema,
  faqUpdateSchema,
  galleryItemUpdateSchema,
  guideUpdateSchema,
  memberUpdateSchema,
  packageUpdateSchema,
  siteSettingUpdateSchema,
  unansweredQuestionUpdateSchema,
} from "@/validators/admin-resource-updates";
import { faqSchema } from "@/validators/faq";
import { galleryItemSchema } from "@/validators/gallery-item";
import { guideSchema } from "@/validators/guide";
import { memberSchema } from "@/validators/member";
import { packageSchema } from "@/validators/package";
import { siteSettingSchema } from "@/validators/site-setting";
import { unansweredQuestionSchema } from "@/validators/unanswered-question";

export const ADMIN_RESOURCES = [
  "packages",
  "guides",
  "members",
  "gallery",
  "faqs",
  "settings",
  "chat-faqs",
  "unanswered-questions",
] as const;

export type AdminResource = (typeof ADMIN_RESOURCES)[number];
export const ORDERABLE_ADMIN_RESOURCES = [
  "packages",
  "guides",
  "gallery",
  "faqs",
  "chat-faqs",
] as const;
export type OrderableAdminResource = (typeof ORDERABLE_ADMIN_RESOURCES)[number];

export function isAdminResource(value: string): value is AdminResource {
  return ADMIN_RESOURCES.some((resource) => resource === value);
}

async function listModel<T>(
  model: Model<T>,
  page: number,
  pageSize: number,
  sort: Record<string, 1 | -1> = { updatedAt: -1 },
) {
  const [items, total] = await Promise.all([
    model
      .find()
      .sort(sort)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    model.countDocuments(),
  ]);
  return { items, page, pageSize, total, pages: Math.ceil(total / pageSize) };
}

async function getModelItem<T>(model: Model<T>, id: string) {
  const item = await model.findById(id).lean();
  return item ? ok({ item }) : notFoundResponse();
}

async function updateModelItem<T>(
  model: Model<T>,
  id: string,
  changes: object,
) {
  const item = await model.findById(id);
  if (!item) {
    return notFoundResponse();
  }
  item.set(changes);
  await item.save();
  return ok({ item: item.toObject() });
}

async function deleteModelItem<T>(model: Model<T>, id: string) {
  const item = await model.findByIdAndDelete(id).lean();
  return item ? ok({ id }) : notFoundResponse();
}

export async function listAdminResource(
  resource: AdminResource,
  page: number,
  pageSize: number,
) {
  await connectToDatabase();
  switch (resource) {
    case "packages":
      return ok(
        await listModel(Package, page, pageSize, {
          order: 1,
          "dates.departure": 1,
          updatedAt: -1,
        }),
      );
    case "guides":
      return ok(await listModel(Guide, page, pageSize, { order: 1, name: 1 }));
    case "members":
      return ok(await listModel(Member, page, pageSize));
    case "gallery":
      return ok(
        await listModel(GalleryItem, page, pageSize, {
          order: 1,
          createdAt: -1,
        }),
      );
    case "faqs":
      return ok(
        await listModel(Faq, page, pageSize, { order: 1, createdAt: 1 }),
      );
    case "settings":
      return ok(await listModel(SiteSetting, page, pageSize));
    case "chat-faqs":
      return ok(
        await listModel(ChatFaq, page, pageSize, { order: 1, updatedAt: -1 }),
      );
    case "unanswered-questions":
      return ok(await listModel(UnansweredQuestion, page, pageSize));
  }
}

async function reorderModel<T>(model: Model<T>, ids: string[], offset: number) {
  const items = await model.find({ _id: { $in: ids } });
  if (items.length !== ids.length) return notFoundResponse();
  const byId = new Map(items.map((item) => [String(item._id), item]));
  await Promise.all(
    ids.map((id, index) => {
      const item = byId.get(id);
      if (!item) return Promise.reject(new Error("Reorder item not found"));
      item.set("order", offset + index);
      return item.save();
    }),
  );
  return ok({ reordered: ids.length });
}

export async function reorderAdminResource(
  resource: OrderableAdminResource,
  ids: string[],
  offset: number,
) {
  await connectToDatabase();
  switch (resource) {
    case "packages":
      return reorderModel(Package, ids, offset);
    case "guides":
      return reorderModel(Guide, ids, offset);
    case "gallery":
      return reorderModel(GalleryItem, ids, offset);
    case "faqs":
      return reorderModel(Faq, ids, offset);
    case "chat-faqs":
      return reorderModel(ChatFaq, ids, offset);
  }
}

export async function getAdminResource(resource: AdminResource, id: string) {
  await connectToDatabase();
  switch (resource) {
    case "packages":
      return getModelItem(Package, id);
    case "guides":
      return getModelItem(Guide, id);
    case "members":
      return getModelItem(Member, id);
    case "gallery":
      return getModelItem(GalleryItem, id);
    case "faqs":
      return getModelItem(Faq, id);
    case "settings":
      return getModelItem(SiteSetting, id);
    case "chat-faqs":
      return getModelItem(ChatFaq, id);
    case "unanswered-questions":
      return getModelItem(UnansweredQuestion, id);
  }
}

export async function createAdminResource(
  resource: AdminResource,
  payload: unknown,
) {
  await connectToDatabase();
  switch (resource) {
    case "packages": {
      const parsed = packageSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return ok(
        {
          item: await Package.create({
            ...parsed.data,
            ...(parsed.data.departureDate
              ? {
                  dates: {
                    ...parsed.data.dates,
                    departure: parsed.data.departureDate,
                  },
                }
              : {}),
            ...(parsed.data.seatsTotal !== undefined
              ? { seatsLeft: parsed.data.seatsTotal }
              : {}),
          }),
        },
        201,
      );
    }
    case "guides": {
      const parsed = guideSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return ok({ item: await Guide.create(parsed.data) }, 201);
    }
    case "members": {
      const parsed = memberSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return ok({ item: await Member.create(parsed.data) }, 201);
    }
    case "gallery": {
      const parsed = galleryItemSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return ok({ item: await GalleryItem.create(parsed.data) }, 201);
    }
    case "faqs": {
      const parsed = faqSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return ok({ item: await Faq.create(parsed.data) }, 201);
    }
    case "settings": {
      const parsed = siteSettingSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      try {
        return ok({ item: await SiteSetting.create(parsed.data) }, 201);
      } catch (error) {
        if (isDuplicateKeyError(error)) return conflictResponse();
        throw error;
      }
    }
    case "chat-faqs": {
      const parsed = chatFaqSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return ok({ item: await ChatFaq.create(parsed.data) }, 201);
    }
    case "unanswered-questions": {
      const parsed = unansweredQuestionSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      try {
        return ok({ item: await UnansweredQuestion.create(parsed.data) }, 201);
      } catch (error) {
        if (isDuplicateKeyError(error)) return conflictResponse();
        throw error;
      }
    }
  }
}

export async function updateAdminResource(
  resource: AdminResource,
  id: string,
  payload: unknown,
) {
  await connectToDatabase();
  switch (resource) {
    case "packages": {
      const parsed = packageUpdateSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      const item = await Package.findById(id);
      if (!item) return notFoundResponse();
      const hasDepartureDate = Object.hasOwn(parsed.data, "departureDate");
      const departureDate = hasDepartureDate
        ? parsed.data.departureDate
        : (item.departureDate ?? item.dates?.departure);
      const hasSeatsTotal = Object.hasOwn(parsed.data, "seatsTotal");
      const seatsTotal = hasSeatsTotal
        ? parsed.data.seatsTotal
        : item.seatsTotal;
      const seatsLeft =
        seatsTotal === undefined
          ? undefined
          : (parsed.data.seatsLeft ??
            item.seatsLeft ??
            (hasSeatsTotal ? seatsTotal : undefined));
      const merged = packageSchema.safeParse({
        ...item.toObject(),
        ...parsed.data,
        departureDate,
        seatsTotal,
        seatsLeft,
        guideIds:
          parsed.data.guideIds ?? item.guideIds.map((id) => id.toString()),
      });
      if (!merged.success) {
        return badRequest("প্যাকেজের তথ্য অসংগত");
      }
      item.set({
        ...parsed.data,
        departureDate,
        seatsTotal,
        seatsLeft,
        ...(hasDepartureDate
          ? {
              dates: {
                ...item.dates,
                ...parsed.data.dates,
                departure: departureDate,
              },
            }
          : {}),
      });
      await item.save();
      return ok({ item: item.toObject() });
    }
    case "guides": {
      const parsed = guideUpdateSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return updateModelItem(Guide, id, parsed.data);
    }
    case "members": {
      const parsed = memberUpdateSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return updateModelItem(Member, id, parsed.data);
    }
    case "gallery": {
      const parsed = galleryItemUpdateSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return updateModelItem(GalleryItem, id, parsed.data);
    }
    case "faqs": {
      const parsed = faqUpdateSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return updateModelItem(Faq, id, parsed.data);
    }
    case "settings": {
      const parsed = siteSettingUpdateSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      try {
        return await updateModelItem(SiteSetting, id, parsed.data);
      } catch (error) {
        if (isDuplicateKeyError(error)) return conflictResponse();
        throw error;
      }
    }
    case "chat-faqs": {
      const parsed = chatFaqUpdateSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      return updateModelItem(ChatFaq, id, parsed.data);
    }
    case "unanswered-questions": {
      const parsed = unansweredQuestionUpdateSchema.safeParse(payload);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      try {
        return await updateModelItem(UnansweredQuestion, id, parsed.data);
      } catch (error) {
        if (isDuplicateKeyError(error)) return conflictResponse();
        throw error;
      }
    }
  }
}

export async function deleteAdminResource(resource: AdminResource, id: string) {
  await connectToDatabase();
  switch (resource) {
    case "packages":
      return deleteModelItem(Package, id);
    case "guides":
      return deleteModelItem(Guide, id);
    case "members":
      return deleteModelItem(Member, id);
    case "gallery":
      return deleteModelItem(GalleryItem, id);
    case "faqs":
      return deleteModelItem(Faq, id);
    case "settings":
      return deleteModelItem(SiteSetting, id);
    case "chat-faqs":
      return deleteModelItem(ChatFaq, id);
    case "unanswered-questions":
      return deleteModelItem(UnansweredQuestion, id);
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export function validateResourceId(id: string) {
  return z
    .string()
    .regex(/^[\da-f]{24}$/i)
    .safeParse(id).success;
}
