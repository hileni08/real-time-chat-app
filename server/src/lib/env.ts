import dotenv from "dotenv";
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET || "devsecret",
  webOrigin: process.env.WEB_ORIGIN || "*",
  adminEmails: (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim()).filter(Boolean),
  uploadDir: process.env.UPLOAD_DIR || "uploads",
  reportsDir: process.env.REPORTS_DIR || "reports",
};
