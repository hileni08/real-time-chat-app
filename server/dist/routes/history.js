"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
router.get("/", async (req, res) => {
    const { userId, fileType, conversationId, start, end } = req.query;
    const where = {};
    if (userId)
        where.userId = userId;
    if (conversationId)
        where.AND = [{ entityType: "conversation" }, { entityId: conversationId }];
    if (fileType)
        where.AND = [{ entityType: "file" }, { metadata: { path: ["mimeType"], string_contains: fileType } }];
    if (start || end)
        where.createdAt = { gte: start ? new Date(start) : undefined, lte: end ? new Date(end) : undefined };
    const items = await prisma_1.prisma.activityLog.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 });
    res.json({ items });
});
exports.default = router;
