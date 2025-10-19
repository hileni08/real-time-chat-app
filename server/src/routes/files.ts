import { Router } from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";
import { env } from "../lib/env";
import { logActivity } from "../lib/activity";

const router = Router();
router.use(requireAuth);

const uploadBase = path.resolve(process.cwd(), env.uploadDir);
fs.mkdirSync(uploadBase, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadBase),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}-${file.originalname}`);
  },
});

const upload = multer({ storage });

router.post("/upload/:conversationId", upload.single("file"), async (req, res) => {
  const { conversationId } = req.params;
  const file = req.file!;
  const userId = req.user!.userId;

  const record = await prisma.fileObject.create({
    data: {
      conversationId,
      uploaderId: userId,
      name: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      storagePath: file.path,
    },
  });

  await logActivity({ userId, action: "UPLOAD", entityType: "file", entityId: record.id, metadata: { conversationId, mimeType: record.mimeType, size: record.size } });

  res.json({ file: record });
});

router.get("/download/:fileId", async (req, res) => {
  const { fileId } = req.params;
  const file = await prisma.fileObject.findUnique({ where: { id: fileId } });
  if (!file || file.isDeleted) return res.status(404).json({ error: "File not found" });
  await logActivity({ userId: req.user!.userId, action: "DOWNLOAD", entityType: "file", entityId: file.id });
  res.download(file.storagePath, file.name);
});

router.get("/view/:fileId", async (req, res) => {
  const { fileId } = req.params;
  const file = await prisma.fileObject.findUnique({ where: { id: fileId } });
  if (!file || file.isDeleted) return res.status(404).json({ error: "File not found" });
  await logActivity({ userId: req.user!.userId, action: "VIEW", entityType: "file", entityId: file.id });
  res.setHeader("Content-Type", file.mimeType);
  res.setHeader("Content-Disposition", `inline; filename="${file.name}"`);
  res.sendFile(path.resolve(file.storagePath));
});

router.get("/by-conversation/:conversationId", async (req, res) => {
  const { conversationId } = req.params;
  const files = await prisma.fileObject.findMany({
    where: { conversationId, isDeleted: false },
    orderBy: { uploadedAt: "desc" },
  });
  res.json({ files });
});

router.post("/share/:fileId", async (req, res) => {
  const { fileId } = req.params;
  const { userId, canDownload } = req.body as { userId: string; canDownload?: boolean };
  const file = await prisma.fileObject.findUnique({ where: { id: fileId } });
  if (!file) return res.status(404).json({ error: "File not found" });
  if (file.uploaderId !== req.user!.userId) return res.status(403).json({ error: "Not allowed" });
  const perm = await prisma.filePermission.upsert({
    where: { fileId_userId: { fileId, userId } },
    update: { canDownload: canDownload ?? true },
    create: { fileId, userId, canDownload: canDownload ?? true },
  });
  await logActivity({ userId: req.user!.userId, action: "SHARE", entityType: "file", entityId: fileId, metadata: { targetUserId: userId, canDownload: perm.canDownload } });
  res.json({ permission: perm });
});

router.delete("/share/:fileId", async (req, res) => {
  const { fileId } = req.params;
  const { userId } = req.body as { userId: string };
  const file = await prisma.fileObject.findUnique({ where: { id: fileId } });
  if (!file) return res.status(404).json({ error: "File not found" });
  if (file.uploaderId !== req.user!.userId) return res.status(403).json({ error: "Not allowed" });
  await prisma.filePermission.delete({ where: { fileId_userId: { fileId, userId } } });
  res.json({ ok: true });
});

router.delete("/:fileId", async (req, res) => {
  const { fileId } = req.params;
  const file = await prisma.fileObject.findUnique({ where: { id: fileId } });
  if (!file) return res.status(404).json({ error: "Not found" });
  if (file.uploaderId !== req.user!.userId) return res.status(403).json({ error: "Not allowed" });
  const updated = await prisma.fileObject.update({ where: { id: fileId }, data: { isDeleted: true } });
  await logActivity({ userId: req.user!.userId, action: "DELETE", entityType: "file", entityId: fileId });
  res.json({ file: updated });
});

export default router;
