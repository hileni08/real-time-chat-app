import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

router.get("/users", async (_req, res) => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
  res.json({ users: users.map(u => ({ id: u.id, email: u.email, name: u.name, createdAt: u.createdAt })) });
});

router.get("/logs", async (_req, res) => {
  const logs = await prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  res.json({ logs });
});

export default router;
