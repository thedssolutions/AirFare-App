import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { AppError } from "../utils/app-error";
import { env } from "../config/env";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      ok: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
    return;
  }

  if (error instanceof z.ZodError) {
    res.status(400).json({
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "The request details are invalid.",
        details: error.flatten(),
      },
    });
    return;
  }

  const isDatabaseError =
    (error instanceof mongoose.Error && mongoose.connection.readyState !== 1) ||
    (error instanceof Error &&
      ["MongoNetworkError", "MongoNetworkTimeoutError", "MongoServerSelectionError"].includes(error.name));

  if (isDatabaseError) {
    res.status(503).json({
      ok: false,
      error: { code: "DATABASE_UNAVAILABLE", message: "The service is temporarily unavailable." },
    });
    return;
  }

  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({
      ok: false,
      error: { code: "INVALID_JSON", message: "The request body must be valid JSON." },
    });
    return;
  }

  if (typeof error === "object" && error !== null && "type" in error && error.type === "entity.too.large") {
    res.status(413).json({
      ok: false,
      error: { code: "PAYLOAD_TOO_LARGE", message: "The request body is too large." },
    });
    return;
  }

  console.error("Unhandled API error:", error);
  res.status(500).json({
    ok: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: env.NODE_ENV === "production" ? "An unexpected error occurred." : "An unexpected server error occurred.",
    },
  });
};
