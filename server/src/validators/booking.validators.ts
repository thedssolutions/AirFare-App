import { z } from "zod";
import { OFFER_SERVICES } from "../models/TravelOffer";

const phone = z.string().trim().min(7).max(30).regex(/^[+\d][\d\s()\-+.]*$/);

export const createBookingRequestSchema = z.object({
  service: z.enum(OFFER_SERVICES),
  offerId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  customerName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  phone,
  message: z.string().trim().max(2000).optional(),
  travelDetails: z.record(
    z.string().min(1).max(60).regex(/^[A-Za-z][A-Za-z0-9_-]*$/),
    z.string().max(1000).transform((value) => value.trim()),
  ).refine((details) => Object.keys(details).length <= 30, "Use no more than 30 travel detail fields."),
}).strict();

export const updateBookingRequestSchema = z.object({
  status: z.enum(["contacted", "accepted", "declined", "cancelled"]),
}).strict();
