import { Router } from "express";
import { createBookingRequest, listBookingRequests, listMyBookingRequests, updateBookingRequest } from "../controllers/booking.controller";
import { authRateLimit } from "../middleware/auth-rate-limit";
import { enquiryRateLimit } from "../middleware/enquiry-rate-limit";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth";

export const bookingRequestRouter = Router();
export const adminBookingRequestRouter = Router();

bookingRequestRouter.get("/mine", requireAuth, authRateLimit, listMyBookingRequests);
bookingRequestRouter.post("/", optionalAuth, enquiryRateLimit, createBookingRequest);

adminBookingRequestRouter.use(requireAuth, requireRole("admin"));
adminBookingRequestRouter.get("/", authRateLimit, listBookingRequests);
adminBookingRequestRouter.patch("/:id", authRateLimit, updateBookingRequest);
