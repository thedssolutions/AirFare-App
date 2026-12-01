import { z } from "zod";

const emailSchema = z.string().trim().email().max(254).transform((email) => email.toLowerCase());
const passwordSchema = z.string().min(8).max(72).refine(
  (password) => Buffer.byteLength(password, "utf8") <= 72,
  "Password must not exceed 72 UTF-8 bytes.",
);
const phoneSchema = z.string().trim().min(7).max(30)
  .regex(/^[+\d][\d\s()\-+.]*$/)
  .refine((value) => {
    const digits = value.replace(/[^\d]/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }, "Enter a valid phone number.");

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
}).strict();

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(72),
}).strict();

export const forgotPasswordSchema = z.object({
  email: emailSchema,
}).strict();

export const resetPasswordSchema = z.object({
  token: z.string().min(32).max(256),
  password: passwordSchema,
}).strict();

export const bootstrapAdminSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
}).strict();
