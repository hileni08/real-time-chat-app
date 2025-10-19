"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
router.get("/users", async (_req, res) => {
    const users = await prisma_1.prisma.user.findMany({ orderBy: { createdAt: "desc" } });
    res.json({ users: users.map(u => ({ id: u.id, email: u.email, name: u.name, createdAt: u.createdAt })) });
});
router.get("/logs", async (_req, res) => {
    const logs = await prisma_1.prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
    res.json({ logs });
});
exports.default = router;
