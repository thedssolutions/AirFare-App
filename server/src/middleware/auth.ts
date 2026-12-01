import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import type { UserRole } from "../models/User";
import { AppError } from "../utils/app-error";

function isUserRole(role: unknown): role is UserRole {
  return role === "customer" || role === "admin";
}

function readToken(req: Parameters<RequestHandler>[0]): string | undefined {
  const authorization = req.header("authorization");
  if (authorization?.startsWith("Bearer ")) return authorization.slice(7);
  return req.cookies?.accessToken;
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = readToken(req);
  if (!token) {
    next(new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue."));
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      !isUserRole(payload.role)
    ) {
      throw new Error("Invalid token claims.");
    }

    req.auth = { userId: payload.sub, role: payload.role };
    next();
  } catch {
    next(new AppError(401, "INVALID_TOKEN", "Your session is invalid or has expired."));
  }
};

export const optionalAuth: RequestHandler = (req, _res, next) => {
  const token = readToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      !isUserRole(payload.role)
    ) {
      throw new Error("Invalid token claims.");
    }

    req.auth = { userId: payload.sub, role: payload.role };
    next();
  } catch {
    next(new AppError(401, "INVALID_TOKEN", "Your session is invalid or has expired."));
  }
};

export function requireRole(role: UserRole): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) {
      next(new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue."));
      return;
    }
    if (req.auth.role !== role) {
      next(new AppError(403, "FORBIDDEN", "You do not have permission to access this resource."));
      return;
    }
    next();
  };
}

export function issueAccessToken(userId: string, role: UserRole): string {
  return jwt.sign({ role } satisfies JwtPayload, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_TTL_SECONDS,
  });
}

export function setAuthCookie(res: Parameters<RequestHandler>[1], token: string): void {
  res.cookie("accessToken", token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: env.JWT_TTL_SECONDS * 1000,
    path: "/",
  });
}
