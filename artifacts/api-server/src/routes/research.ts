import { Router } from "express";
import { db, researchRequestsTable, usersTable, researchRepositoryTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth.js";
import type { AuthRequest } from "../lib/auth.js";
import { createNotification, createAuditLog } from "../lib/notifications.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const { status, researcher_id, adviser_id } = req.query;
  const user = req.user!;

  const allRequests = await db
    .select({
      id: researchRequestsTable.id,
      researcherId: researchRequestsTable.researcherId,
      researchTitle: researchRequestsTable.researchTitle,
      department: researchRequestsTable.department,
      description: researchRequestsTable.description,
      budget: researchRequestsTable.budget,
      proposalFile: researchRequestsTable.proposalFile,
      status: researchRequestsTable.status,
      assignedAdviser: researchRequestsTable.assignedAdviser,
      defenseScheduledAt: researchRequestsTable.defenseScheduledAt,
      defenseGrade: researchRequestsTable.defenseGrade,
      defenseProofFile: researchRequestsTable.defenseProofFile,
      createdAt: researchRequestsTable.createdAt,
      researcherName: usersTable.name,
    })
    .from(researchRequestsTable)
    .leftJoin(usersTable, eq(researchRequestsTable.researcherId, usersTable.id));

  let filtered = allRequests;

  if (user.role === "student") {
    filtered = filtered.filter(r => r.researcherId === user.id);
  } else if (user.role === "adviser") {
    filtered = filtered.filter(r => r.assignedAdviser === user.id);
  }

  if (status) filtered = filtered.filter(r => r.status === status);
  if (researcher_id) filtered = filtered.filter(r => r.researcherId === parseInt(researcher_id as string));
  if (adviser_id) filtered = filtered.filter(r => r.assignedAdviser === parseInt(adviser_id as string));

  const advisers = await db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).where(eq(usersTable.role, "adviser"));
  const adviserMap = new Map(advisers.map(a => [a.id, a.name]));

  const result = filtered.map(r => ({
    ...r,
    adviserName: r.assignedAdviser ? adviserMap.get(r.assignedAdviser) : null,
  }));

  res.json(result);
});

router.post("/", requireAuth, requireRole("student", "admin"), async (req: AuthRequest, res) => {
  const { researchTitle, department, description, budget, proposalFile } = req.body;
  const user = req.user!;

  if (!researchTitle || !department || !description) {
    res.status(400).json({ error: "Bad Request", message: "researchTitle, department, and description are required" });
    return;
  }

  const [request] = await db.insert(researchRequestsTable).values({
    researcherId: user.id,
    researchTitle,
    department,
    description,
    budget: budget?.toString(),
    proposalFile,
    status: "pending_payment",
  }).returning();

  await createNotification(user.id, `Your research "${researchTitle}" has been submitted. Please proceed with payment.`);
  await createAuditLog(user.id, `Submitted research request: ${researchTitle}`);

  const allUsers = await db.select({ id: usersTable.id, role: usersTable.role }).from(usersTable).where(eq(usersTable.role, "staff"));
  for (const staffUser of allUsers) {
    await createNotification(staffUser.id, `New research request submitted: "${researchTitle}" by ${user.name}`);
  }

  res.status(201).json({
    ...request,
    researcherName: user.name,
    adviserName: null,
  });
});

router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const requests = await db
    .select({
      id: researchRequestsTable.id,
      researcherId: researchRequestsTable.researcherId,
      researchTitle: researchRequestsTable.researchTitle,
      department: researchRequestsTable.department,
      description: researchRequestsTable.description,
      budget: researchRequestsTable.budget,
      proposalFile: researchRequestsTable.proposalFile,
      status: researchRequestsTable.status,
      assignedAdviser: researchRequestsTable.assignedAdviser,
      defenseScheduledAt: researchRequestsTable.defenseScheduledAt,
      defenseGrade: researchRequestsTable.defenseGrade,
      defenseProofFile: researchRequestsTable.defenseProofFile,
      createdAt: researchRequestsTable.createdAt,
      researcherName: usersTable.name,
    })
    .from(researchRequestsTable)
    .leftJoin(usersTable, eq(researchRequestsTable.researcherId, usersTable.id))
    .where(eq(researchRequestsTable.id, id))
    .limit(1);

  if (!requests.length) {
    res.status(404).json({ error: "Not Found", message: "Research request not found" });
    return;
  }

  const r = requests[0];
  let adviserName = null;
  if (r.assignedAdviser) {
    const adviser = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, r.assignedAdviser)).limit(1);
    adviserName = adviser[0]?.name;
  }

  res.json({ ...r, adviserName });
});

router.put("/:id", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const { researchTitle, department, description, budget, proposalFile, status } = req.body;

  const [updated] = await db.update(researchRequestsTable).set({
    ...(researchTitle && { researchTitle }),
    ...(department && { department }),
    ...(description && { description }),
    ...(budget !== undefined && { budget: budget?.toString() }),
    ...(proposalFile !== undefined && { proposalFile }),
    ...(status && { status }),
  }).where(eq(researchRequestsTable.id, id)).returning();

  if (!updated) {
    res.status(404).json({ error: "Not Found", message: "Research request not found" });
    return;
  }

  await createAuditLog(req.user!.id, `Updated research request ${id}: status=${updated.status}`);
  res.json({ ...updated, researcherName: null, adviserName: null });
});

router.post("/:id/assign-adviser", requireAuth, requireRole("staff", "admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const { adviserId } = req.body;

  if (!adviserId) {
    res.status(400).json({ error: "Bad Request", message: "adviserId is required" });
    return;
  }

  const [updated] = await db.update(researchRequestsTable).set({
    assignedAdviser: adviserId,
    status: "under_review",
  }).where(eq(researchRequestsTable.id, id)).returning();

  if (!updated) {
    res.status(404).json({ error: "Not Found", message: "Research request not found" });
    return;
  }

  await createNotification(adviserId, `You have been assigned to review: "${updated.researchTitle}"`);
  await createNotification(updated.researcherId, `An adviser has been assigned to review your research: "${updated.researchTitle}"`);
  await createAuditLog(req.user!.id, `Assigned adviser ${adviserId} to research request ${id}`);

  const adviser = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, adviserId)).limit(1);
  const researcher = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, updated.researcherId)).limit(1);

  res.json({
    ...updated,
    researcherName: researcher[0]?.name,
    adviserName: adviser[0]?.name,
  });
});

router.post("/:id/schedule-defense", requireAuth, requireRole("staff", "admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const { scheduleDate, message } = req.body;
  const user = req.user!;

  if (!scheduleDate) {
    res.status(400).json({ error: "Bad Request", message: "scheduleDate is required" });
    return;
  }

  const parsedDate = new Date(scheduleDate);
  if (isNaN(parsedDate.getTime())) {
    res.status(400).json({ error: "Bad Request", message: "Invalid date format for scheduleDate" });
    return;
  }

  const existing = await db.select().from(researchRequestsTable).where(eq(researchRequestsTable.id, id)).limit(1);
  if (!existing.length) {
    res.status(404).json({ error: "Not Found", message: "Research request not found" });
    return;
  }

  if (existing[0].status !== "pending_defense") {
    res.status(400).json({ error: "Bad Request", message: "Research is not in 'pending_defense' status" });
    return;
  }

  const [updated] = await db.update(researchRequestsTable).set({
    defenseScheduledAt: new Date(scheduleDate),
  }).where(eq(researchRequestsTable.id, id)).returning();

  const formattedDate = new Date(scheduleDate).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
  await createNotification(updated.researcherId, `Your final defense for "${updated.researchTitle}" has been scheduled for ${formattedDate}.${message ? ` Note: ${message}` : ""}`);
  await createAuditLog(user.id, `Scheduled final defense for research ${id} on ${formattedDate}`);

  const adviserName = updated.assignedAdviser
    ? (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, updated.assignedAdviser)).limit(1))[0]?.name
    : null;
  const researcherName = (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, updated.researcherId)).limit(1))[0]?.name;

  res.json({ ...updated, researcherName, adviserName });
});

router.post("/:id/submit-defense-grade", requireAuth, requireRole("student", "admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const { grade, proofFile } = req.body;
  const user = req.user!;

  if (!grade) {
    res.status(400).json({ error: "Bad Request", message: "grade is required" });
    return;
  }

  if (!proofFile) {
    res.status(400).json({ error: "Bad Request", message: "proofFile is required" });
    return;
  }

  const existing = await db.select().from(researchRequestsTable).where(eq(researchRequestsTable.id, id)).limit(1);
  if (!existing.length) {
    res.status(404).json({ error: "Not Found", message: "Research request not found" });
    return;
  }

  if (existing[0].status !== "pending_defense") {
    res.status(400).json({ error: "Bad Request", message: "Research is not in 'pending_defense' status" });
    return;
  }

  if (user.role === "student" && existing[0].researcherId !== user.id) {
    res.status(403).json({ error: "Forbidden", message: "You can only submit grades for your own research" });
    return;
  }

  if (!existing[0].defenseScheduledAt) {
    res.status(400).json({ error: "Bad Request", message: "Defense has not been scheduled yet. Please wait for staff to schedule your defense." });
    return;
  }

  const [updated] = await db.update(researchRequestsTable).set({
    defenseGrade: grade,
    defenseProofFile: proofFile,
    status: "for_final_approval",
  }).where(eq(researchRequestsTable.id, id)).returning();

  const staffUsers = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.role, "staff"));
  const adminUsers = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.role, "admin"));
  for (const u of [...staffUsers, ...adminUsers]) {
    await createNotification(u.id, `Student has submitted defense grade for "${updated.researchTitle}". Ready for final approval.`);
  }
  await createAuditLog(user.id, `Submitted defense grade "${grade}" for research ${id}`);

  const adviserName = updated.assignedAdviser
    ? (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, updated.assignedAdviser)).limit(1))[0]?.name
    : null;
  const researcherName = (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, updated.researcherId)).limit(1))[0]?.name;

  res.json({ ...updated, researcherName, adviserName });
});

router.post("/:id/final-approval", requireAuth, requireRole("staff", "admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const { decision, remarks } = req.body;
  const user = req.user!;

  if (!decision || !["approved", "rejected"].includes(decision)) {
    res.status(400).json({ error: "Bad Request", message: "decision must be 'approved' or 'rejected'" });
    return;
  }

  const existing = await db.select().from(researchRequestsTable).where(eq(researchRequestsTable.id, id)).limit(1);
  if (!existing.length) {
    res.status(404).json({ error: "Not Found", message: "Research request not found" });
    return;
  }

  if (existing[0].status !== "for_final_approval") {
    res.status(400).json({ error: "Bad Request", message: "Research is not in 'for_final_approval' status" });
    return;
  }

  const [updated] = await db.update(researchRequestsTable).set({
    status: decision,
  }).where(eq(researchRequestsTable.id, id)).returning();

  const research = await db.select({ researchTitle: researchRequestsTable.researchTitle, researcherId: researchRequestsTable.researcherId, department: researchRequestsTable.department }).from(researchRequestsTable).where(eq(researchRequestsTable.id, id)).limit(1);

  if (research.length) {
    if (decision === "approved") {
      const researcher = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, research[0].researcherId)).limit(1);
      await db.insert(researchRepositoryTable).values({
        researchTitle: research[0].researchTitle,
        researcher: researcher[0]?.name || "Unknown",
        department: research[0].department || "Unknown",
        researchId: id,
      });
      await createNotification(research[0].researcherId, `Your research "${research[0].researchTitle}" has been APPROVED after final defense! It has been added to the repository.${remarks ? ` Remarks: ${remarks}` : ""}`);
    } else {
      await createNotification(research[0].researcherId, `Your research "${research[0].researchTitle}" has been REJECTED after final defense review.${remarks ? ` Remarks: ${remarks}` : " No additional remarks."}`);
    }
  }

  await createAuditLog(user.id, `Final ${decision} for research ${id}${remarks ? `: ${remarks}` : ""}`);

  const adviserName = updated.assignedAdviser
    ? (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, updated.assignedAdviser)).limit(1))[0]?.name
    : null;
  const researcherName = (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, updated.researcherId)).limit(1))[0]?.name;

  res.json({ ...updated, researcherName, adviserName });
});

export default router;
