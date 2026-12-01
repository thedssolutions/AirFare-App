import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler } from "./middleware/error-handler";
import { notFound } from "./middleware/not-found";
import { apiRouter } from "./routes";
import { AppError } from "./utils/app-error";

export const app = express();

app.disable("x-powered-by");
app.set("trust proxy", env.TRUST_PROXY);

app.use(helmet());
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || env.corsOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new AppError(403, "ORIGIN_NOT_ALLOWED", "This origin is not allowed to access the API."));
  },
}));
app.use(cookieParser());
app.use(express.json({ limit: "25kb" }));
app.use("/api/v1", apiRouter);
app.use(notFound);
app.use(errorHandler);
