import { Router } from "express";
import type { FilterQuery } from "mongoose";
import { z } from "zod";
import { getTravelOfferModel, type TravelOfferRecord } from "../models/TravelOffer";
import { requireAuth, requireRole } from "../middleware/auth";
import { AppError } from "../utils/app-error";
import type { CatalogService } from "../validators/catalog.validators";

type SearchFilters = Record<string, string | number | undefined>;

export interface CatalogRouteConfig {
  service: CatalogService;
  searchableFields: Record<string, string>;
  minimumFields?: Record<string, string>;
}

function escapedRegex(value: string): RegExp {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

function parseWithSchema<T>(schema: z.ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(400, "VALIDATION_ERROR", "The catalog request is invalid.", parsed.error.flatten());
  }
  return parsed.data;
}

function queryFilter(config: CatalogRouteConfig, filters: SearchFilters): FilterQuery<TravelOfferRecord> {
  const filter: FilterQuery<TravelOfferRecord> = { service: config.service, active: true };

  for (const [parameter, attribute] of Object.entries(config.searchableFields)) {
    const value = filters[parameter];
    if (typeof value === "string" && value.trim()) {
      filter[`attributes.${attribute}`] = escapedRegex(value.trim());
    }
  }

  for (const [parameter, attribute] of Object.entries(config.minimumFields ?? {})) {
    const value = filters[parameter];
    if (typeof value === "number") {
      filter[`attributes.${attribute}`] = { $gte: value };
    }
  }

  if (typeof filters.q === "string" && filters.q) {
    const regex = escapedRegex(filters.q);
    filter.$or = [
      { name: regex },
      { summary: regex },
      { "attributes.destination": regex },
      { "attributes.origin": regex },
    ];
  }

  return filter;
}

function validId(id: string): void {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new AppError(400, "INVALID_ID", "The catalog item ID is invalid.");
  }
}

export function createPublicCatalogRouter(
  config: CatalogRouteConfig,
  searchSchema: z.ZodType<SearchFilters>,
) {
  const router = Router();
  const list = async (req: Parameters<import("express").RequestHandler>[0], res: Parameters<import("express").RequestHandler>[1]) => {
    const filters = parseWithSchema(searchSchema, req.query);
    const filter = queryFilter(config, filters);
    const page = Number(filters.page ?? 1);
    const limit = Number(filters.limit ?? 20);
    const Offer = getTravelOfferModel(config.service);
    const [items, total] = await Promise.all([
      Offer.find(filter).sort({ price: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Offer.countDocuments(filter),
    ]);

    res.json({
      ok: true,
      data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
    });
  };

  router.get("/search", list);
  router.get("/", list);
  router.get("/:slug", async (req, res) => {
    const slug = String(req.params.slug);
    const Offer = getTravelOfferModel(config.service);
    const item = await Offer.findOne({ service: config.service, slug, active: true }).lean();
    if (!item) throw new AppError(404, "CATALOG_ITEM_NOT_FOUND", "This travel option is not available.");
    res.json({ ok: true, data: { item } });
  });

  return router;
}

export function createAdminCatalogRouter(
  config: CatalogRouteConfig,
  createSchema: z.ZodObject,
) {
  const router = Router();
  router.use(requireAuth, requireRole("admin"));

  router.get("/", async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const filter = { service: config.service };
    const Offer = getTravelOfferModel(config.service);
    const [items, total] = await Promise.all([
      Offer.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Offer.countDocuments(filter),
    ]);
    res.json({ ok: true, data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
  });

  router.post("/", async (req, res) => {
    const input = parseWithSchema(createSchema, req.body);
    if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");

    try {
      const Offer = getTravelOfferModel(config.service);
      const item = await Offer.create({ ...input, service: config.service, createdBy: req.auth.userId });
      res.status(201).json({ ok: true, data: { item } });
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
        throw new AppError(409, "CATALOG_SLUG_EXISTS", "A catalog item with this slug already exists.");
      }
      throw error;
    }
  });

  router.patch("/:id", async (req, res) => {
    const id = String(req.params.id);
    validId(id);
    const input = parseWithSchema(createSchema.partial().strict(), req.body);
    if (Object.keys(input).length === 0) {
      throw new AppError(400, "EMPTY_UPDATE", "Provide at least one field to update.");
    }

    try {
      const Offer = getTravelOfferModel(config.service);
      const item = await Offer.findOneAndUpdate(
        { _id: id, service: config.service },
        { $set: input },
        { new: true, runValidators: true },
      );
      if (!item) throw new AppError(404, "CATALOG_ITEM_NOT_FOUND", "This catalog item was not found.");
      res.json({ ok: true, data: { item } });
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
        throw new AppError(409, "CATALOG_SLUG_EXISTS", "A catalog item with this slug already exists.");
      }
      throw error;
    }
  });

  router.delete("/:id", async (req, res) => {
    const id = String(req.params.id);
    validId(id);
    const Offer = getTravelOfferModel(config.service);
    const item = await Offer.findOneAndUpdate(
      { _id: id, service: config.service },
      { $set: { active: false } },
      { new: true },
    );
    if (!item) throw new AppError(404, "CATALOG_ITEM_NOT_FOUND", "This catalog item was not found.");
    res.json({ ok: true, data: { item } });
  });

  return router;
}
