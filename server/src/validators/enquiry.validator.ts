import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { ParsedQs } from "qs";
import { z } from "zod";
import { AppError } from "../utils/app-error";

const fieldNameSchema = z
  .string()
  .min(1)
  .max(60)
  .regex(/^[A-Za-z][A-Za-z0-9_-]*$/, "Field names may contain letters, numbers, underscores, and hyphens.");

const fieldValueSchema = z
  .string()
  .max(3_000)
  .transform((value) => value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim());

export const enquirySchema = z.object({
  type: z.string().trim().min(1).max(60).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/),
  subject: z.string().trim().min(1).max(150).transform((value) => value.replace(/[\u0000-\u001F\u007F]/g, "")),
  sourcePage: z.string().trim().max(200).transform((value) => value.replace(/[\u0000-\u001F\u007F]/g, "")).optional(),
  fields: z.record(fieldNameSchema, fieldValueSchema).superRefine((fields, context) => {
    const count = Object.keys(fields).length;
    if (count === 0 || count > 40) {
      context.addIssue({
        code: "custom",
        message: "Provide between 1 and 40 enquiry fields.",
      });
    }

    if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email)) {
      context.addIssue({ code: "custom", path: ["email"], message: "Enter a valid email address." });
    }

    if (fields.phone) {
      const digits = fields.phone.replace(/[^\d]/g, "");
      if (!/^[+\d][\d\s()\-+.]*$/.test(fields.phone) || digits.length < 7 || digits.length > 15) {
        context.addIssue({ code: "custom", path: ["phone"], message: "Enter a valid phone number." });
      }
    }
  }),
}).strict();

export type EnquiryInput = z.infer<typeof enquirySchema>;

export interface EnquiryLocals {
  validatedEnquiry: EnquiryInput;
}

export const validateEnquiry: RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  EnquiryLocals
> = (req, res, next) => {
  const result = enquirySchema.safeParse(req.body);

  if (!result.success) {
    next(new AppError(400, "VALIDATION_ERROR", "The enquiry details are invalid.", result.error.flatten()));
    return;
  }

  res.locals.validatedEnquiry = result.data;
  next();
};
