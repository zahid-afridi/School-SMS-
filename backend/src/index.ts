import "dotenv/config";
import { existsSync } from "node:fs";
import path from "node:path";
import express, { Request, Response, Application } from "express";
import cors from "cors";
import { validateEnv, env, isOfflineStorage } from "./config/env.js";
import { HttpStatus } from "./constants/httpStatus.js";
import { ApiMessages } from "./constants/messages.js";
import { initStorage, getStorageInfo } from "./lib/storage.js";
import { disconnectPrisma, getDatabaseInfo, getPrisma, initPrisma } from "./lib/prisma.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { notFoundHandler } from "./middleware/notFound.middleware.js";
import router from "./routes/index.js";
import { ApiResponse } from "./utils/ApiResponse.js";
import { AppError } from "./utils/AppError.js";
import { asyncHandler } from "./utils/asyncHandler.js";

validateEnv();
initStorage();

const app: Application = express();

app.use(cors());
app.use(express.json());

initPrisma();

if (isOfflineStorage()) {
  app.use("/uploads", express.static(path.resolve(env.uploadDir)));
}

app.get(
  "/health",
  asyncHandler(async (_req: Request, res: Response) => {
    try {
      await getPrisma().$queryRaw`SELECT 1`;
      return ApiResponse.success(res, {
        message: "Service is healthy",
        data: getDatabaseInfo(),
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : ApiMessages.DB_UNAVAILABLE,
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  })
);

app.use("/api", router);

const frontendDir = [
  process.env.SCHOOL_SMS_FRONTEND_DIR?.trim(),
  path.resolve(process.cwd(), "../frontend/dist"),
  path.resolve(process.cwd(), "../frontend"),
].find((dir) => Boolean(dir && existsSync(path.join(dir, "index.html"))));

if (frontendDir) {
  app.use(express.static(frontendDir, { index: false }));
  app.get(/^(?!\/(?:api|uploads|health)(?:\/|$)).*/, (_req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    res.sendFile(path.join(frontendDir, "index.html"));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  const db = getDatabaseInfo();
  const storage = getStorageInfo();
  console.log(`Server running on http://localhost:${env.port}`);
  console.log(`Mode: ${db.mode} (${db.provider})`);
  console.log(`Storage: ${storage.provider}${storage.uploadDir ? ` → ${storage.uploadDir}` : ""}`);
});

process.on("SIGINT", async () => {
  await disconnectPrisma();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await disconnectPrisma();
  process.exit(0);
});
