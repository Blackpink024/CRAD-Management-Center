import { Router } from "express";
import { db, reviewsTable, researchRequestsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth.js";
import type { AuthRequest } from "../lib/auth.js";
import { createNotification, createAuditLog } from "../lib/notifications.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const { research_id, adviser_id } = req.query;
  const user = req.user!;

  const allReviews = await db
    .select({
      id: reviewsTable.id,
      researchId: reviewsTable.researchId,
      adviserId: reviewsTable.adviserId,
      feedback: reviewsTable.feedback,
      decision: reviewsTable.decision,
      reviewDate: reviewsTable.reviewDate,
      researchTitle: researchRequestsTable.researchTitle,
      adviserName: usersTable.name,
    })
    .from(reviewsTable)
    .leftJoin(researchRequestsTable, eq(reviewsTable.researchId, researchRequestsTable.id))
    .leftJoin(usersTable, eq(reviewsTable.adviserId, usersTable.id));

  let filtered = allReviews;

  if (user.role === "adviser") {
    filtered = filtered.filter(r => r.adviserId === user.id);
  }

  if (research_id) filtered = filtered.filter(r => r.researchId === parseInt(research_id as string));
  if (adviser_id) filtered = filtered.filter(r => r.adviserId === parseInt(adviser_id as string));

  res.json(filtered);
});

router.post("/", requireAuth, requireRole("adviser", "admin"), async (req: AuthRequest, res) => {
  const { researchId, feedback, decision } = req.body;
  const user = req.user!;

  if (!researchId || !decision) {
    res.status(400).json({ error: "Bad Request", message: "researchId and decision are required" });
    return;
  }

  const [review] = await db.insert(reviewsTable).values({
    researchId,
    adviserId: user.id,
    feedback,
    decision,
  }).returning();

  const newStatus = decision === "approved" ? "pending_defense" : "rejected";
  await db.update(researchRequestsTable).set({ status: newStatus }).where(eq(researchRequestsTable.id, researchId));

  const research = await db.select({ researchTitle: researchRequestsTable.researchTitle, researcherId: researchRequestsTable.researcherId, department: researchRequestsTable.department }).from(researchRequestsTable).where(eq(researchRequestsTable.id, researchId)).limit(1);

  if (research.length) {
    if (decision === "approved") {
      await createNotification(research[0].researcherId, `Your research "${research[0].researchTitle}" has been approved by your adviser! Your research is now pending final defense scheduling.`);

      const staffUsers = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.role, "staff"));
      const adminUsers = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.role, "admin"));
      for (const u of [...staffUsers, ...adminUsers]) {
        await createNotification(u.id, `Research "${research[0].researchTitle}" has been approved by adviser and needs a final defense schedule.`);
      }
    } else {
      await createNotification(research[0].researcherId, `Your research "${research[0].researchTitle}" has been rejected by your adviser.`);
    }
  }

  await createAuditLog(user.id, `Submitted ${decision} review for research ${researchId}`);

  res.status(201).json({
    ...review,
    researchTitle: research[0]?.researchTitle,
    adviserName: user.name,
  });
});

router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const reviews = await db
    .select({
      id: reviewsTable.id,
      researchId: reviewsTable.researchId,
      adviserId: reviewsTable.adviserId,
      feedback: reviewsTable.feedback,
      decision: reviewsTable.decision,
      reviewDate: reviewsTable.reviewDate,
      researchTitle: researchRequestsTable.researchTitle,
      adviserName: usersTable.name,
    })
    .from(reviewsTable)
    .leftJoin(researchRequestsTable, eq(reviewsTable.researchId, researchRequestsTable.id))
    .leftJoin(usersTable, eq(reviewsTable.adviserId, usersTable.id))
    .where(eq(reviewsTable.id, id))
    .limit(1);

  if (!reviews.length) {
    res.status(404).json({ error: "Not Found", message: "Review not found" });
    return;
  }

  res.json(reviews[0]);
});

export default router;
