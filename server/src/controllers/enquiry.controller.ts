import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { ParsedQs } from "qs";
import { Enquiry } from "../models/Enquiry";
import type { EnquiryLocals } from "../validators/enquiry.validator";

export const createEnquiry: RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  EnquiryLocals
> = async (_req, res) => {
  const input = res.locals.validatedEnquiry;

  if (Object.values(input.fields).every((value) => value.length === 0)) {
    res.status(400).json({
      ok: false,
      error: { code: "EMPTY_ENQUIRY", message: "At least one enquiry field must have a value." },
    });
    return;
  }

  if (input.fields.company_website) {
    res.status(201).json({ ok: true, data: { accepted: true } });
    return;
  }

  const fields = Object.fromEntries(
    Object.entries(input.fields).filter(([key, value]) => key !== "company_website" && value.length > 0),
  );
  const enquiry = await Enquiry.create({
    type: input.type,
    subject: input.subject,
    sourcePage: input.sourcePage,
    fields,
  });

  res.status(201).json({
    ok: true,
    data: {
      id: enquiry.id,
      createdAt: enquiry.createdAt.toISOString(),
    },
  });
};
