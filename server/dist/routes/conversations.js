"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
router.get("/", async (req, res) => {
    const conversations = await prisma_1.prisma.conversation.findMany({
        where: { participants: { some: { userId: req.user.userId } } },
        orderBy: { updatedAt: "desc" },
    });
    res.json({ conversations });
});
router.post("/", async (req, res) => {
    const { participantIds, name } = req.body;
    const creatorId = req.user.userId;
    const type = participantIds.length > 1 ? "GROUP" : "DIRECT";
    const conversation = await prisma_1.prisma.conversation.create({
        data: {
            type,
            name: name || null,
            createdById: creatorId,
            participants: {
                create: [
                    { userId: creatorId, role: "ADMIN" },
                    ...participantIds.filter((id) => id !== creatorId).map((id) => ({ userId: id, role: "MEMBER" })),
                ],
            },
        },
    });
    res.json({ conversation });
});
exports.default = router;
