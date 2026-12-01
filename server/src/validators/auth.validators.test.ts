import assert from "node:assert/strict";
import test from "node:test";
import { registerSchema } from "./auth.validators";

test("normalizes emails and accepts customer signup details", () => {
  const result = registerSchema.safeParse({
    name: "Example Customer",
    email: "  TRAVELLER@example.com ",
    phone: "+1 555 010 0100",
    password: "A secure password",
  });

  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.email, "traveller@example.com");
});

test("rejects short passwords and phone values without enough digits", () => {
  const result = registerSchema.safeParse({
    name: "Example Customer",
    email: "traveller@example.com",
    phone: "+++++++",
    password: "short",
    role: "admin",
  });

  assert.equal(result.success, false);
});
