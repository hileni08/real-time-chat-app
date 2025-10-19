"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const pdfkit_1 = __importDefault(require("pdfkit"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const env_1 = require("../lib/env");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
const reportsBase = path_1.default.resolve(process.cwd(), env_1.env.reportsDir);
fs_1.default.mkdirSync(reportsBase, { recursive: true });
router.post("/generate", async (req, res) => {
    const { type, format, filters } = req.body;
    const userId = req.user.userId;
    const report = await prisma_1.prisma.report.create({ data: { createdById: userId, type, format, status: "PENDING", filters } });
    // Simple inline generation for demo purposes
    const filePath = path_1.default.join(reportsBase, `${report.id}.${format.toLowerCase()}`);
    if (format === "CSV") {
        const header = "id,type,createdAt\n";
        fs_1.default.writeFileSync(filePath, header + `${report.id},${type},${new Date().toISOString()}\n`);
    }
    else {
        const doc = new pdfkit_1.default();
        doc.pipe(fs_1.default.createWriteStream(filePath));
        doc.fontSize(18).text(`Report: ${type}`);
        doc.text(`Generated at: ${new Date().toISOString()}`);
        doc.end();
    }
    const updated = await prisma_1.prisma.report.update({ where: { id: report.id }, data: { status: "READY", filePath, completedAt: new Date() } });
    res.json({ report: updated });
});
router.get("/:reportId/download", async (req, res) => {
    const { reportId } = req.params;
    const report = await prisma_1.prisma.report.findUnique({ where: { id: reportId } });
    if (!report?.filePath)
        return res.status(404).json({ error: "Not found" });
    res.download(report.filePath);
});
router.get("/", async (req, res) => {
    const reports = await prisma_1.prisma.report.findMany({ where: { createdById: req.user.userId }, orderBy: { createdAt: "desc" } });
    res.json({ reports });
});
exports.default = router;
