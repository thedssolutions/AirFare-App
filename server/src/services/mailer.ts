import nodemailer from "nodemailer";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";

export function isMailConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  if (!isMailConfigured() || !env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    throw new AppError(503, "EMAIL_NOT_CONFIGURED", "Password reset email is not configured.");
  }

  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });

  await transport.sendMail({
    from: env.MAIL_FROM ?? env.SMTP_USER,
    to,
    subject: "Reset your Airfare Travel password",
    text: `Use this link to reset your password. It expires in 30 minutes:\n\n${resetUrl}`,
  });
}
