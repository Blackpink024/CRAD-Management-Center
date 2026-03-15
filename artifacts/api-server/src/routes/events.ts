import { Router } from "express";
import { db, eventsTable, researchRequestsTable, usersTable, notificationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth.js";
import type { AuthRequest } from "../lib/auth.js";
import { createNotification, createAuditLog } from "../lib/notifications.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const { research_id } = req.query;

  const allEvents = await db
    .select({
      id: eventsTable.id,
      researchId: eventsTable.researchId,
      eventTitle: eventsTable.eventTitle,
      eventDate: eventsTable.eventDate,
      location: eventsTable.location,
      description: eventsTable.description,
      createdAt: eventsTable.createdAt,
      researchTitle: researchRequestsTable.researchTitle,
    })
    .from(eventsTable)
    .leftJoin(researchRequestsTable, eq(eventsTable.researchId, researchRequestsTable.id));

  let filtered = allEvents;
  if (research_id) filtered = filtered.filter(e => e.researchId === parseInt(research_id as string));

  res.json(filtered);
});

router.post("/", requireAuth, requireRole("staff", "admin"), async (req: AuthRequest, res) => {
  const { researchId, eventTitle, eventDate, location, description } = req.body;
  const user = req.user!;

  if (!eventTitle || !eventDate) {
    res.status(400).json({ error: "Bad Request", message: "eventTitle and eventDate are required" });
    return;
  }

  const [event] = await db.insert(eventsTable).values({
    researchId,
    eventTitle,
    eventDate: new Date(eventDate),
    location,
    description,
  }).returning();

  const allUsers = await db.select({ id: usersTable.id }).from(usersTable);
  for (const u of allUsers) {
    await createNotification(u.id, `New event scheduled: "${eventTitle}" on ${new Date(eventDate).toLocaleDateString()}`);
  }

  await createAuditLog(user.id, `Created event: ${eventTitle}`);

  let researchTitle = null;
  if (researchId) {
    const research = await db.select({ researchTitle: researchRequestsTable.researchTitle }).from(researchRequestsTable).where(eq(researchRequestsTable.id, researchId)).limit(1);
    researchTitle = research[0]?.researchTitle;
  }

  res.status(201).json({ ...event, researchTitle });
});

router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const events = await db
    .select({
      id: eventsTable.id,
      researchId: eventsTable.researchId,
      eventTitle: eventsTable.eventTitle,
      eventDate: eventsTable.eventDate,
      location: eventsTable.location,
      description: eventsTable.description,
      createdAt: eventsTable.createdAt,
      researchTitle: researchRequestsTable.researchTitle,
    })
    .from(eventsTable)
    .leftJoin(researchRequestsTable, eq(eventsTable.researchId, researchRequestsTable.id))
    .where(eq(eventsTable.id, id))
    .limit(1);

  if (!events.length) {
    res.status(404).json({ error: "Not Found", message: "Event not found" });
    return;
  }

  res.json(events[0]);
});

router.put("/:id", requireAuth, requireRole("staff", "admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const { eventTitle, eventDate, location, description } = req.body;

  const [updated] = await db.update(eventsTable).set({
    ...(eventTitle && { eventTitle }),
    ...(eventDate && { eventDate: new Date(eventDate) }),
    ...(location !== undefined && { location }),
    ...(description !== undefined && { description }),
  }).where(eq(eventsTable.id, id)).returning();

  if (!updated) {
    res.status(404).json({ error: "Not Found", message: "Event not found" });
    return;
  }

  await createAuditLog(req.user!.id, `Updated event ${id}`);
  res.json({ ...updated, researchTitle: null });
});

router.delete("/:id", requireAuth, requireRole("staff", "admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const [deleted] = await db.delete(eventsTable).where(eq(eventsTable.id, id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Not Found", message: "Event not found" });
    return;
  }
  await createAuditLog(req.user!.id, `Deleted event ${id}`);
  res.json({ success: true, message: "Event deleted" });
});

router.post("/:id/confirm", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const user = req.user!;
  const event = await db.select({ eventTitle: eventsTable.eventTitle }).from(eventsTable).where(eq(eventsTable.id, id)).limit(1);
  if (!event.length) {
    res.status(404).json({ error: "Not Found", message: "Event not found" });
    return;
  }
  await createAuditLog(user.id, `Confirmed participation for event: ${event[0].eventTitle}`);
  res.json({ success: true, message: "Participation confirmed" });
});

export default router;
