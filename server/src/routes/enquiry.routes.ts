import { Router } from "express";
import { createEnquiry } from "../controllers/enquiry.controller";
import { enquiryRateLimit } from "../middleware/enquiry-rate-limit";
import { validateEnquiry } from "../validators/enquiry.validator";

export const enquiryRouter = Router();

enquiryRouter.post("/", enquiryRateLimit, validateEnquiry, createEnquiry);
