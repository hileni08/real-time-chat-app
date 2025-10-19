import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  const conversations = await prisma.conversation.findMany({
    where: { participants: { some: { userId: req.user!.userId } } },
    orderBy: { updatedAt: "desc" },
  });
  res.json({ conversations });
});

router.post("/", async (req, res) => {
  const { participantIds, name } = req.body as { participantIds: string[]; name?: string };
  const creatorId = req.user!.userId;
  const type = participantIds.length > 1 ? "GROUP" : "DIRECT";
  const conversation = await prisma.conversation.create({
    data: {
      type,
      name: name || null,
      createdById: creatorId,
      participants: {
        create: [
          { userId: creatorId, role: "ADMIN" },
          ...participantIds.filter((id) => id !== creatorId).map((id) => ({ userId: id, role: "MEMBER" as const })),
        ],
      },
    },
  });
  res.json({ conversation });
});

export default router;
