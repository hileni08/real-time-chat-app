"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma_1 = require("../lib/prisma");
const jwt_1 = require("../lib/jwt");
const activity_1 = require("../lib/activity");
const router = (0, express_1.Router)();
router.post("/signup", async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password)
        return res.status(400).json({ error: "Email and password required" });
    const existing = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (existing)
        return res.status(409).json({ error: "Email already in use" });
    const passwordHash = await bcrypt_1.default.hash(password, 10);
    const user = await prisma_1.prisma.user.create({ data: { email, name, passwordHash, emailVerifiedAt: new Date() } });
    const token = (0, jwt_1.signToken)({ userId: user.id, email: user.email, isAdmin: false });
    await (0, activity_1.logActivity)({ userId: user.id, action: "SIGNUP", entityType: "user", entityId: user.id });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
});
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const user = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (!user)
        return res.status(401).json({ error: "Invalid credentials" });
    const ok = await bcrypt_1.default.compare(password, user.passwordHash);
    if (!ok)
        return res.status(401).json({ error: "Invalid credentials" });
    const token = (0, jwt_1.signToken)({ userId: user.id, email: user.email, isAdmin: false });
    await (0, activity_1.logActivity)({ userId: user.id, action: "LOGIN", entityType: "user", entityId: user.id });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
});
router.post("/password/reset", async (req, res) => {
    const { email } = req.body;
    const user = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (!user)
        return res.json({ ok: true });
    // Stub: generate token and pretend to send email
    const token = Math.random().toString(36).slice(2);
    await prisma_1.prisma.user.update({ where: { id: user.id }, data: { passwordResetToken: token, passwordResetTokenExpiresAt: new Date(Date.now() + 1000 * 60 * 30) } });
    res.json({ ok: true });
});
router.post("/password/update", async (req, res) => {
    const { token, newPassword } = req.body;
    const user = await prisma_1.prisma.user.findFirst({ where: { passwordResetToken: token, passwordResetTokenExpiresAt: { gt: new Date() } } });
    if (!user)
        return res.status(400).json({ error: "Invalid or expired token" });
    const passwordHash = await bcrypt_1.default.hash(newPassword, 10);
    await prisma_1.prisma.user.update({ where: { id: user.id }, data: { passwordHash, passwordResetToken: null, passwordResetTokenExpiresAt: null } });
    res.json({ ok: true });
});
exports.default = router;
