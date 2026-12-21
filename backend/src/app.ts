import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import config from "./config";
import { prisma } from "./lib/prisma";
import { notFound } from "./middlewares/notFound";
import { globalErrorHandler } from "./middlewares/globalErrorHandler";
import { applicationRoutes } from "./modules/application/application.route";
import { branchRoutes } from "./modules/branch/branch.route";
import { authRoutes } from "./modules/auth/auth.route";
import { governmentResponseRoutes } from "./modules/governmentResponse/governmentResponse.route";
import { requestLogger } from "./middlewares/requestLogger";
import { adminRoutes } from "./modules/admin/admin.route";

const app: Application = express();

app.use(
  cors({
    origin: config.app_url?.split(",").map((origin) => origin.trim()) ?? true,
    credentials: true,
  }),
);

// app.use(
//   "/api/payments/confirm",
//   express.raw({ type: "application/json" }),
//   (req, res, next) => {
//     next();
//   },
// );

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(requestLogger);

app.get("/", (req: Request, res: Response) => {
  res.send(`Welcome to the eKYC Demo Backend!`);
});

app.get("/health/db", async (req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ success: true, database: "connected" });
  } catch (err) {
    console.error("DB health check failed:", err);
    res.status(503).json({ success: false, database: "unreachable" });
  }
});

app.use("/api/v1/application", applicationRoutes);
app.use("/api/v1/governmentResponse", governmentResponseRoutes);
// app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/branch", branchRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/admin", adminRoutes);

app.use(notFound);

app.use(globalErrorHandler);

export default app;
