import assert from "node:assert/strict";
import test from "node:test";
import { enquirySchema } from "./enquiry.validator";

test("accepts the website quote request and normalizes field values", () => {
  const result = enquirySchema.safeParse({
    type: "flight-search",
    subject: " Flight search request ",
    sourcePage: "/flights",
    fields: {
      name: "  Traveller  ",
      origin: "Delhi",
      destination: "London",
    },
  });

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.fields.name, "Traveller");
    assert.equal(result.data.subject, "Flight search request");
  }
});

test("rejects malformed types, unsafe field names, and excessive field counts", () => {
  const malformedType = enquirySchema.safeParse({
    type: "$where",
    subject: "Enquiry",
    fields: { name: "Traveller" },
  });
  const unsafeField = enquirySchema.safeParse({
    type: "contact",
    subject: "Enquiry",
    fields: { "$where": "1" },
  });
  const tooManyFields = enquirySchema.safeParse({
    type: "contact",
    subject: "Enquiry",
    fields: Object.fromEntries(Array.from({ length: 41 }, (_, index) => [`field${index}`, "value"])),
  });

  assert.equal(malformedType.success, false);
  assert.equal(unsafeField.success, false);
  assert.equal(tooManyFields.success, false);
});

test("rejects invalid email addresses and phone numbers", () => {
  const result = enquirySchema.safeParse({
    type: "contact",
    subject: "Contact enquiry",
    fields: {
      email: "not-an-email",
      phone: "12",
    },
  });

  assert.equal(result.success, false);
});
