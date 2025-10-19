import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const items = await prisma.notification.findMany({ where: { userId: req.user!.userId }, orderBy: { createdAt: "desc" } });
  res.json({ notifications: items });
});

router.post("/read/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
  res.json({ ok: true });
});

router.post("/push-token", async (req, res) => {
  const { token, platform } = req.body as { token: string; platform: "FCM" | "APNS" | "WEBPUSH" };
  const userId = req.user!.userId;
  await prisma.pushToken.upsert({
    where: { token },
    update: { userId, platform },
    create: { token, platform, userId },
  });
  res.json({ ok: true });
});

export default router;
