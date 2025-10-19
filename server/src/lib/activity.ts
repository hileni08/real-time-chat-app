import { prisma } from "./prisma";

export type ActivityPayload = {
  userId?: string | null;
  action: "UPLOAD" | "DOWNLOAD" | "VIEW" | "DELETE" | "SHARE" | "MESSAGE_SENT" | "MESSAGE_READ" | "REPORT_GENERATED" | "LOGIN" | "SIGNUP";
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Record<string, unknown> | undefined;
};

export async function logActivity(payload: ActivityPayload) {
  const { userId = null, action, entityType = null, entityId = null, metadata } = payload;
  const data: any = { action };
  if (userId) data.userId = userId;
  if (entityType) data.entityType = entityType;
  if (entityId) data.entityId = entityId;
  if (metadata !== undefined) data.metadata = metadata;
  return prisma.activityLog.create({ data });
}
