import { Router } from "express";
import { db, announcementsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth.js";
import type { AuthRequest } from "../lib/auth.js";
import { createAuditLog } from "../lib/notifications.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const allAnnouncements = await db
    .select({
      id: announcementsTable.id,
      title: announcementsTable.title,
      content: announcementsTable.content,
      createdBy: announcementsTable.createdBy,
      createdAt: announcementsTable.createdAt,
      createdByName: usersTable.name,
    })
    .from(announcementsTable)
    .leftJoin(usersTable, eq(announcementsTable.createdBy, usersTable.id))
    .orderBy(announcementsTable.createdAt);

  res.json(allAnnouncements);
});

router.post("/", requireAuth, requireRole("staff", "admin"), async (req: AuthRequest, res) => {
  const { title, content } = req.body;
  const user = req.user!;

  if (!title || !content) {
    res.status(400).json({ error: "Bad Request", message: "title and content are required" });
    return;
  }

  const [announcement] = await db.insert(announcementsTable).values({
    title,
    content,
    createdBy: user.id,
  }).returning();

  await createAuditLog(user.id, `Created announcement: ${title}`);

  res.status(201).json({ ...announcement, createdByName: user.name });
});

router.delete("/:id", requireAuth, requireRole("staff", "admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const [deleted] = await db.delete(announcementsTable).where(eq(announcementsTable.id, id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Not Found", message: "Announcement not found" });
    return;
  }
  await createAuditLog(req.user!.id, `Deleted announcement ${id}`);
  res.json({ success: true, message: "Announcement deleted" });
});

export default router;
