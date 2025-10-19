"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middleware/auth");
const env_1 = require("../lib/env");
const activity_1 = require("../lib/activity");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
const uploadBase = path_1.default.resolve(process.cwd(), env_1.env.uploadDir);
fs_1.default.mkdirSync(uploadBase, { recursive: true });
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadBase),
    filename: (_req, file, cb) => {
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        cb(null, `${unique}-${file.originalname}`);
    },
});
const upload = (0, multer_1.default)({ storage });
router.post("/upload/:conversationId", upload.single("file"), async (req, res) => {
    const { conversationId } = req.params;
    const file = req.file;
    const userId = req.user.userId;
    const record = await prisma_1.prisma.fileObject.create({
        data: {
            conversationId,
            uploaderId: userId,
            name: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            storagePath: file.path,
        },
    });
    await (0, activity_1.logActivity)({ userId, action: "UPLOAD", entityType: "file", entityId: record.id, metadata: { conversationId, mimeType: record.mimeType, size: record.size } });
    res.json({ file: record });
});
router.get("/download/:fileId", async (req, res) => {
    const { fileId } = req.params;
    const file = await prisma_1.prisma.fileObject.findUnique({ where: { id: fileId } });
    if (!file || file.isDeleted)
        return res.status(404).json({ error: "File not found" });
    await (0, activity_1.logActivity)({ userId: req.user.userId, action: "DOWNLOAD", entityType: "file", entityId: file.id });
    res.download(file.storagePath, file.name);
});
router.get("/view/:fileId", async (req, res) => {
    const { fileId } = req.params;
    const file = await prisma_1.prisma.fileObject.findUnique({ where: { id: fileId } });
    if (!file || file.isDeleted)
        return res.status(404).json({ error: "File not found" });
    await (0, activity_1.logActivity)({ userId: req.user.userId, action: "VIEW", entityType: "file", entityId: file.id });
    res.setHeader("Content-Type", file.mimeType);
    res.setHeader("Content-Disposition", `inline; filename="${file.name}"`);
    res.sendFile(path_1.default.resolve(file.storagePath));
});
router.get("/by-conversation/:conversationId", async (req, res) => {
    const { conversationId } = req.params;
    const files = await prisma_1.prisma.fileObject.findMany({
        where: { conversationId, isDeleted: false },
        orderBy: { uploadedAt: "desc" },
    });
    res.json({ files });
});
router.post("/share/:fileId", async (req, res) => {
    const { fileId } = req.params;
    const { userId, canDownload } = req.body;
    const file = await prisma_1.prisma.fileObject.findUnique({ where: { id: fileId } });
    if (!file)
        return res.status(404).json({ error: "File not found" });
    if (file.uploaderId !== req.user.userId)
        return res.status(403).json({ error: "Not allowed" });
    const perm = await prisma_1.prisma.filePermission.upsert({
        where: { fileId_userId: { fileId, userId } },
        update: { canDownload: canDownload ?? true },
        create: { fileId, userId, canDownload: canDownload ?? true },
    });
    await (0, activity_1.logActivity)({ userId: req.user.userId, action: "SHARE", entityType: "file", entityId: fileId, metadata: { targetUserId: userId, canDownload: perm.canDownload } });
    res.json({ permission: perm });
});
router.delete("/share/:fileId", async (req, res) => {
    const { fileId } = req.params;
    const { userId } = req.body;
    const file = await prisma_1.prisma.fileObject.findUnique({ where: { id: fileId } });
    if (!file)
        return res.status(404).json({ error: "File not found" });
    if (file.uploaderId !== req.user.userId)
        return res.status(403).json({ error: "Not allowed" });
    await prisma_1.prisma.filePermission.delete({ where: { fileId_userId: { fileId, userId } } });
    res.json({ ok: true });
});
router.delete("/:fileId", async (req, res) => {
    const { fileId } = req.params;
    const file = await prisma_1.prisma.fileObject.findUnique({ where: { id: fileId } });
    if (!file)
        return res.status(404).json({ error: "Not found" });
    if (file.uploaderId !== req.user.userId)
        return res.status(403).json({ error: "Not allowed" });
    const updated = await prisma_1.prisma.fileObject.update({ where: { id: fileId }, data: { isDeleted: true } });
    await (0, activity_1.logActivity)({ userId: req.user.userId, action: "DELETE", entityType: "file", entityId: fileId });
    res.json({ file: updated });
});
exports.default = router;
