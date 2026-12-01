import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/airfare_travel"),
  CORS_ORIGINS: z.string().default("http://localhost:3000,http://127.0.0.1:3000"),
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
  JWT_SECRET: z.string().min(32).default("local-development-secret-change-before-deploy-123456"),
  JWT_TTL_SECONDS: z.coerce.number().int().positive().default(3600),
  ADMIN_SETUP_KEY: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().min(32).optional(),
  ),
  PASSWORD_RESET_URL: z.string().url().default("http://localhost:3000/my-account/reset-password"),
  SMTP_HOST: z.preprocess((value) => value === "" ? undefined : value, z.string().optional()),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_USER: z.preprocess((value) => value === "" ? undefined : value, z.string().optional()),
  SMTP_PASS: z.preprocess((value) => value === "" ? undefined : value, z.string().optional()),
  MAIL_FROM: z.preprocess((value) => value === "" ? undefined : value, z.string().optional()),
  MAIL_TO: z.preprocess((value) => value === "" ? undefined : value, z.string().optional()),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment configuration:", parsedEnv.error.flatten().fieldErrors);
  throw new Error("The API environment configuration is invalid.");
}

if (
  parsedEnv.data.NODE_ENV === "production" &&
  parsedEnv.data.JWT_SECRET === "local-development-secret-change-before-deploy-123456"
) {
  throw new Error("Set a unique JWT_SECRET before running the API in production.");
}

export const env = {
  ...parsedEnv.data,
  corsOrigins: parsedEnv.data.CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
