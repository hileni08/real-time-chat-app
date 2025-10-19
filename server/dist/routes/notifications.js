"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
router.get("/", async (req, res) => {
    const items = await prisma_1.prisma.notification.findMany({ where: { userId: req.user.userId }, orderBy: { createdAt: "desc" } });
    res.json({ notifications: items });
});
router.post("/read/:id", async (req, res) => {
    const { id } = req.params;
    await prisma_1.prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
    res.json({ ok: true });
});
router.post("/push-token", async (req, res) => {
    const { token, platform } = req.body;
    const userId = req.user.userId;
    await prisma_1.prisma.pushToken.upsert({
        where: { token },
        update: { userId, platform },
        create: { token, platform, userId },
    });
    res.json({ ok: true });
});
exports.default = router;
