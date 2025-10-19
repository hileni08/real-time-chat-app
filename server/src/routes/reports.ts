import { Router } from "express";
import { prisma } from "../lib/prisma";
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { env } from "../lib/env";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

const reportsBase = path.resolve(process.cwd(), env.reportsDir);
fs.mkdirSync(reportsBase, { recursive: true });

router.post("/generate", async (req, res) => {
  const { type, format, filters } = req.body as { type: "UPLOADS_PER_USER" | "MOST_DOWNLOADED_FILES" | "STORAGE_USAGE" | "MESSAGE_COUNTS"; format: "CSV" | "PDF"; filters?: any };
  const userId = req.user!.userId;

  const report = await prisma.report.create({ data: { createdById: userId, type, format, status: "PENDING", filters } });

  // Simple inline generation for demo purposes
  const filePath = path.join(reportsBase, `${report.id}.${format.toLowerCase()}`);
  if (format === "CSV") {
    const header = "id,type,createdAt\n";
    fs.writeFileSync(filePath, header + `${report.id},${type},${new Date().toISOString()}\n`);
  } else {
    const doc = new PDFDocument();
    doc.pipe(fs.createWriteStream(filePath));
    doc.fontSize(18).text(`Report: ${type}`);
    doc.text(`Generated at: ${new Date().toISOString()}`);
    doc.end();
  }

  const updated = await prisma.report.update({ where: { id: report.id }, data: { status: "READY", filePath, completedAt: new Date() } });
  res.json({ report: updated });
});

router.get("/:reportId/download", async (req, res) => {
  const { reportId } = req.params;
  const report = await prisma.report.findUnique({ where: { id: reportId } });
  if (!report?.filePath) return res.status(404).json({ error: "Not found" });
  res.download(report.filePath);
});

router.get("/", async (req, res) => {
  const reports = await prisma.report.findMany({ where: { createdById: req.user!.userId }, orderBy: { createdAt: "desc" } });
  res.json({ reports });
});

export default router;
