import type { RequestHandler } from "express";
import { BookingRequest } from "../models/BookingRequest";
import { getTravelOfferModel } from "../models/TravelOffer";
import { User } from "../models/User";
import { AppError } from "../utils/app-error";
import { createBookingRequestSchema, updateBookingRequestSchema } from "../validators/booking.validators";

export const createBookingRequest: RequestHandler = async (req, res) => {
  const input = createBookingRequestSchema.parse(req.body);
  const Offer = getTravelOfferModel(input.service);
  const offer = input.offerId
    ? await Offer.findOne({ _id: input.offerId, service: input.service, active: true })
    : null;

  if (input.offerId && !offer) {
    throw new AppError(404, "OFFER_NOT_AVAILABLE", "This travel option is no longer available.");
  }

  const user = req.auth ? await User.findById(req.auth.userId).select("_id") : null;
  const request = await BookingRequest.create({
    ...input,
    userId: user?._id,
    priceSnapshot: offer
      ? { name: offer.name, amount: offer.price, currency: offer.currency, unit: offer.priceUnit }
      : undefined,
  });

  res.status(202).json({
    ok: true,
    data: {
      id: request.id,
      status: request.status,
      message: "Your booking request was received. This is not a confirmed booking or ticket.",
    },
  });
};

export const listMyBookingRequests: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to view your booking requests.");
  }

  const requests = await BookingRequest.find({ userId: req.auth.userId })
    .select("_id service offerId travelDetails priceSnapshot status createdAt updatedAt")
    .sort({ createdAt: -1 })
    .limit(100)
    .exec();

  res.json({ ok: true, data: { items: requests.map((request) => request.toJSON()) } });
};

export const listBookingRequests: RequestHandler = async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const allowedStatuses = ["pending", "contacted", "accepted", "declined", "cancelled"];
  const status = req.query.status;
  if (status !== undefined && (typeof status !== "string" || !allowedStatuses.includes(status))) {
    throw new AppError(400, "INVALID_STATUS", "The booking request status filter is invalid.");
  }
  const filter = status ? { status } : {};
  const [items, total] = await Promise.all([
    BookingRequest.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    BookingRequest.countDocuments(filter),
  ]);
  res.json({ ok: true, data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
};

export const updateBookingRequest: RequestHandler = async (req, res) => {
  const id = String(req.params.id);
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new AppError(400, "INVALID_ID", "The booking request ID is invalid.");
  }
  const { status } = updateBookingRequestSchema.parse(req.body);
  const item = await BookingRequest.findByIdAndUpdate(id, { $set: { status } }, { new: true, runValidators: true });
  if (!item) throw new AppError(404, "BOOKING_REQUEST_NOT_FOUND", "This booking request was not found.");
  res.json({ ok: true, data: { item } });
};
