import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";
import { getIo } from "../lib/io";
import { logActivity } from "../lib/activity";

const router = Router();
router.use(requireAuth);

router.get("/:conversationId", async (req, res) => {
  const { conversationId } = req.params;
  const cursor = req.query.cursor as string | undefined;
  const take = Number(req.query.take || 20);

  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
    take: take + 1,
    cursor: cursor ? { id: cursor } : undefined,
    include: { attachments: { include: { file: true } }, readReceipts: true },
  });

  let nextCursor: string | null = null;
  if (messages.length > take) {
    const last = messages.pop()!;
    nextCursor = last.id;
  }

  res.json({ messages: messages.reverse(), nextCursor });
});

router.post("/:conversationId", async (req, res) => {
  const { conversationId } = req.params;
  const { content, attachmentFileIds } = req.body as { content: string; attachmentFileIds?: string[] };
  const senderId = req.user!.userId;

  // ensure user is in conversation
  const participant = await prisma.conversationParticipant.findFirst({ where: { conversationId, userId: senderId } });
  if (!participant) return res.status(403).json({ error: "Not a participant" });

  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId,
      content,
      attachments: attachmentFileIds && attachmentFileIds.length > 0
        ? { create: attachmentFileIds.map((fileId) => ({ fileId })) }
        : undefined,
    },
    include: { attachments: { include: { file: true } }, readReceipts: true },
  });

  await logActivity({ userId: senderId, action: "MESSAGE_SENT", entityType: "conversation", entityId: conversationId, metadata: { messageId: message.id } });

  getIo()?.to(`conv:${conversationId}`).emit("message:new", message);
  res.json({ message });
});

router.post("/:conversationId/read", async (req, res) => {
  const { conversationId } = req.params;
  const { messageIds } = req.body as { messageIds: string[] };
  const userId = req.user!.userId;
  if (!Array.isArray(messageIds) || messageIds.length === 0) return res.status(400).json({ error: "messageIds required" });

  const data = await prisma.$transaction(async (tx) => {
    const toCreate = messageIds.map((id) => ({ messageId: id, userId, readAt: new Date() }));
    // createMany skip duplicates via unique index
    // @ts-expect-error Prisma types for skipDuplicates are strict in some versions
    await tx.messageReadReceipt.createMany({ data: toCreate, skipDuplicates: true });
    return tx.messageReadReceipt.findMany({ where: { userId, messageId: { in: messageIds } } });
  });

  await logActivity({ userId, action: "MESSAGE_READ", entityType: "conversation", entityId: conversationId, metadata: { messageIds } });

  getIo()?.to(`conv:${conversationId}`).emit("message:read", { userId, messageIds });
  res.json({ receipts: data });
});

export default router;
