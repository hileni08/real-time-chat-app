import { Router } from "express";
import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma";
import { signToken } from "../lib/jwt";
import { logActivity } from "../lib/activity";

const router = Router();

router.post("/signup", async (req, res) => {
  const { email, password, name } = req.body as { email: string; password: string; name?: string };
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "Email already in use" });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, name, passwordHash, emailVerifiedAt: new Date() } });
  const token = signToken({ userId: user.id, email: user.email, isAdmin: false });
  await logActivity({ userId: user.id, action: "SIGNUP", entityType: "user", entityId: user.id });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const token = signToken({ userId: user.id, email: user.email, isAdmin: false });
  await logActivity({ userId: user.id, action: "LOGIN", entityType: "user", entityId: user.id });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
});

router.post("/password/reset", async (req, res) => {
  const { email } = req.body as { email: string };
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.json({ ok: true });
  // Stub: generate token and pretend to send email
  const token = Math.random().toString(36).slice(2);
  await prisma.user.update({ where: { id: user.id }, data: { passwordResetToken: token, passwordResetTokenExpiresAt: new Date(Date.now() + 1000 * 60 * 30) } });
  res.json({ ok: true });
});

router.post("/password/update", async (req, res) => {
  const { token, newPassword } = req.body as { token: string; newPassword: string };
  const user = await prisma.user.findFirst({ where: { passwordResetToken: token, passwordResetTokenExpiresAt: { gt: new Date() } } });
  if (!user) return res.status(400).json({ error: "Invalid or expired token" });
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash, passwordResetToken: null, passwordResetTokenExpiresAt: null } });
  res.json({ ok: true });
});

export default router;
