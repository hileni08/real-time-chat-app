import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const { userId, fileType, conversationId, start, end } = req.query as Record<string, string | undefined>;
  const where: any = {};
  if (userId) where.userId = userId;
  if (conversationId) where.AND = [{ entityType: "conversation" }, { entityId: conversationId }];
  if (fileType) where.AND = [{ entityType: "file" }, { metadata: { path: ["mimeType"], string_contains: fileType } }];
  if (start || end) where.createdAt = { gte: start ? new Date(start) : undefined, lte: end ? new Date(end) : undefined };

  const items = await prisma.activityLog.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 });
  res.json({ items });
});

export default router;
