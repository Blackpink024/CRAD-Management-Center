import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";
import type { AuthRequest } from "../lib/auth.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const notifications = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.userId, userId))
    .orderBy(notificationsTable.createdAt);

  res.json(notifications.reverse());
});

router.post("/:id/read", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const userId = req.user!.id;

  await db.update(notificationsTable)
    .set({ status: "read" })
    .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userId, userId)));

  res.json({ success: true, message: "Notification marked as read" });
});

router.post("/read-all", requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  await db.update(notificationsTable)
    .set({ status: "read" })
    .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.status, "unread")));

  res.json({ success: true, message: "All notifications marked as read" });
});

export default router;
