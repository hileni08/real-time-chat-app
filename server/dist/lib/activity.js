"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logActivity = logActivity;
const prisma_1 = require("./prisma");
async function logActivity(payload) {
    const { userId = null, action, entityType = null, entityId = null, metadata } = payload;
    const data = { action };
    if (userId)
        data.userId = userId;
    if (entityType)
        data.entityType = entityType;
    if (entityId)
        data.entityId = entityId;
    if (metadata !== undefined)
        data.metadata = metadata;
    return prisma_1.prisma.activityLog.create({ data });
}
