import { db, notificationsTable } from "@workspace/db";
import { auditLogsTable } from "@workspace/db";

export async function createNotification(userId: number, message: string) {
  await db.insert(notificationsTable).values({
    userId,
    message,
    status: "unread",
  });
}

export async function createAuditLog(userId: number | null, action: string) {
  await db.insert(auditLogsTable).values({
    userId: userId ?? undefined,
    action,
  });
}
