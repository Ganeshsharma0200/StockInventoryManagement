import cors from "cors";
import express from "express";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import { adminRouter } from "./routes/admin.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { businessRouter } from "./routes/business.routes.js";
import { customerRouter } from "./routes/customer.routes.js";
import { dashboardRouter } from "./routes/dashboard.routes.js";
import { invoiceRouter } from "./routes/invoice.routes.js";
import { reportRouter } from "./routes/report.routes.js";
import { AppError } from "./utils/AppError.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.get("/health", (_req, res) => {
  res.json({ ok: true, name: "PayPing API" });
});

app.use("/api/auth", authRouter);
app.use("/api/business", businessRouter);
app.use("/api/customers", customerRouter);
app.use("/api/invoices", invoiceRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/reports", reportRouter);
app.use("/api/admin", adminRouter);

app.use((_req, _res, next) => {
  next(new AppError("Route not found", 404));
});

app.use((err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? "Something went wrong" : err.message;

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    message,
    details: err.details || undefined
  });
});
