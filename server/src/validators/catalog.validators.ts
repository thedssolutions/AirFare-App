import { z } from "zod";

const label = z.string().trim().min(1).max(120);
const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(140);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}, "Enter a valid calendar date.");
const currency = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/);
const commonFields = {
  slug,
  name: label.max(140),
  summary: z.string().trim().min(1).max(2000),
  price: z.number().finite().min(0).max(1_000_000_000),
  currency,
  imageUrl: z.string().trim().max(2000).optional(),
  active: z.boolean().default(true),
};

const catalogItem = <T extends z.ZodType>(priceUnit: z.ZodType, attributes: T) =>
  z.object({ ...commonFields, priceUnit, attributes }).strict();

export const flightOfferSchema = catalogItem(
  z.literal("per_person"),
  z.object({
    origin: label,
    destination: label,
    tripType: z.enum(["oneway", "round", "multi"]),
    departureDate: isoDate,
    returnDate: isoDate.optional(),
    airline: label.optional(),
    flightNumber: z.string().trim().max(20).optional(),
    cabin: z.enum(["Economy", "Premium Economy", "Business", "First"]),
    seatsAvailable: z.number().int().min(0).max(500),
  }).strict().refine(
    (attributes) => attributes.tripType !== "round" || Boolean(attributes.returnDate),
    { path: ["returnDate"], message: "Return date is required for a round trip." },
  ),
);

export const hotelOfferSchema = catalogItem(
  z.literal("per_night"),
  z.object({
    destination: label,
    propertyName: label,
    propertyType: z.enum(["Hotel", "Resort", "Villa", "Guesthouse", "Other"]),
    starRating: z.number().int().min(1).max(5).optional(),
    maxGuests: z.number().int().min(1).max(100),
    roomType: label,
    amenities: z.array(label).max(50).default([]),
  }).strict(),
);

export const busOfferSchema = catalogItem(
  z.literal("per_seat"),
  z.object({
    origin: label,
    destination: label,
    travelDate: isoDate,
    operator: label,
    departureTime: z.string().trim().min(1).max(20),
    arrivalTime: z.string().trim().min(1).max(20),
    coachType: label,
    seatsAvailable: z.number().int().min(0).max(200),
  }).strict(),
);

export const cabOfferSchema = catalogItem(
  z.enum(["per_trip", "per_vehicle"]),
  z.object({
    serviceType: z.enum(["Airport transfer", "Outstation", "Local hire", "Sightseeing"]),
    pickup: label,
    drop: label.optional(),
    vehicleType: label,
    maxPassengers: z.number().int().min(1).max(20),
  }).strict(),
);

export const cruiseOfferSchema = catalogItem(
  z.literal("per_person"),
  z.object({
    destination: label,
    cruiseLine: label,
    departureDate: isoDate,
    durationNights: z.number().int().min(1).max(365),
    cabinType: label,
    maxGuests: z.number().int().min(1).max(20),
  }).strict(),
);

export const holidayOfferSchema = catalogItem(
  z.literal("per_package"),
  z.object({
    destination: label,
    region: z.enum(["Domestic", "International"]),
    categories: z.array(label).min(1).max(20),
    duration: z.string().trim().min(1).max(80),
    highlights: z.array(label).max(50).default([]),
    inclusions: z.array(label).max(50).default([]),
    exclusions: z.array(label).max(50).default([]),
    featured: z.boolean().default(false),
  }).strict(),
);

const searchBase = {
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};

export const flightSearchSchema = z.object({
  ...searchBase,
  from: label.optional(),
  to: label.optional(),
  date: isoDate.optional(),
  returnDate: isoDate.optional(),
  tripType: z.enum(["oneway", "round", "multi"]).optional(),
  cabin: z.enum(["Economy", "Premium Economy", "Business", "First"]).optional(),
}).strict();

export const hotelSearchSchema = z.object({
  ...searchBase,
  destination: label.optional(),
  guests: z.coerce.number().int().min(1).max(100).optional(),
  propertyType: z.enum(["Hotel", "Resort", "Villa", "Guesthouse", "Other"]).optional(),
}).strict();

export const busSearchSchema = z.object({
  ...searchBase,
  from: label.optional(),
  to: label.optional(),
  date: isoDate.optional(),
}).strict();

export const cabSearchSchema = z.object({
  ...searchBase,
  service: z.enum(["Airport transfer", "Outstation", "Local hire", "Sightseeing"]).optional(),
  pickup: label.optional(),
  drop: label.optional(),
  vehicle: label.optional(),
}).strict();

export const cruiseSearchSchema = z.object({
  ...searchBase,
  destination: label.optional(),
  departure: isoDate.optional(),
  cruiseLine: label.optional(),
}).strict();

export const holidaySearchSchema = z.object({
  ...searchBase,
  destination: label.optional(),
  region: z.enum(["Domestic", "International"]).optional(),
  category: label.optional(),
}).strict();

export const catalogSearchSchemas = {
  flights: flightSearchSchema,
  hotels: hotelSearchSchema,
  buses: busSearchSchema,
  cabs: cabSearchSchema,
  cruises: cruiseSearchSchema,
  holidays: holidaySearchSchema,
};

export const catalogCreateSchemas = {
  flights: flightOfferSchema,
  hotels: hotelOfferSchema,
  buses: busOfferSchema,
  cabs: cabOfferSchema,
  cruises: cruiseOfferSchema,
  holidays: holidayOfferSchema,
};

export type CatalogService = keyof typeof catalogCreateSchemas;
