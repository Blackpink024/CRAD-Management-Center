import { Router } from "express";
import { db, paymentsTable, researchRequestsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth.js";
import type { AuthRequest } from "../lib/auth.js";
import { createNotification, createAuditLog } from "../lib/notifications.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const { research_id, payment_status } = req.query;

  const allPayments = await db
    .select({
      id: paymentsTable.id,
      researchId: paymentsTable.researchId,
      amount: paymentsTable.amount,
      receiptFile: paymentsTable.receiptFile,
      paymentStatus: paymentsTable.paymentStatus,
      verifiedBy: paymentsTable.verifiedBy,
      createdAt: paymentsTable.createdAt,
      researchTitle: researchRequestsTable.researchTitle,
    })
    .from(paymentsTable)
    .leftJoin(researchRequestsTable, eq(paymentsTable.researchId, researchRequestsTable.id));

  let filtered = allPayments;

  if (req.user!.role === "student") {
    const myResearch = await db.select({ id: researchRequestsTable.id }).from(researchRequestsTable).where(eq(researchRequestsTable.researcherId, req.user!.id));
    const myIds = new Set(myResearch.map(r => r.id));
    filtered = filtered.filter(p => myIds.has(p.researchId));
  }

  if (research_id) filtered = filtered.filter(p => p.researchId === parseInt(research_id as string));
  if (payment_status) filtered = filtered.filter(p => p.paymentStatus === payment_status);

  const staffUsers = await db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable);
  const userMap = new Map(staffUsers.map(u => [u.id, u.name]));

  const result = filtered.map(p => ({
    ...p,
    verifiedByName: p.verifiedBy ? userMap.get(p.verifiedBy) : null,
  }));

  res.json(result);
});

router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const { researchId, amount, receiptFile } = req.body;
  const user = req.user!;

  if (!researchId || !amount) {
    res.status(400).json({ error: "Bad Request", message: "researchId and amount are required" });
    return;
  }

  const [payment] = await db.insert(paymentsTable).values({
    researchId,
    amount: amount.toString(),
    receiptFile,
    paymentStatus: "pending",
  }).returning();

  const research = await db.select({ researchTitle: researchRequestsTable.researchTitle }).from(researchRequestsTable).where(eq(researchRequestsTable.id, researchId)).limit(1);

  await createNotification(user.id, `Payment submitted for "${research[0]?.researchTitle}". Waiting for verification.`);
  await createAuditLog(user.id, `Submitted payment for research ${researchId}`);

  const staffUsers = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.role, "staff"));
  for (const staff of staffUsers) {
    await createNotification(staff.id, `New payment submitted for research: "${research[0]?.researchTitle}"`);
  }

  res.status(201).json({ ...payment, researchTitle: research[0]?.researchTitle, verifiedByName: null });
});

router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const payments = await db
    .select({
      id: paymentsTable.id,
      researchId: paymentsTable.researchId,
      amount: paymentsTable.amount,
      receiptFile: paymentsTable.receiptFile,
      paymentStatus: paymentsTable.paymentStatus,
      verifiedBy: paymentsTable.verifiedBy,
      createdAt: paymentsTable.createdAt,
      researchTitle: researchRequestsTable.researchTitle,
    })
    .from(paymentsTable)
    .leftJoin(researchRequestsTable, eq(paymentsTable.researchId, researchRequestsTable.id))
    .where(eq(paymentsTable.id, id))
    .limit(1);

  if (!payments.length) {
    res.status(404).json({ error: "Not Found", message: "Payment not found" });
    return;
  }

  res.json({ ...payments[0], verifiedByName: null });
});

router.post("/:id/verify", requireAuth, requireRole("staff", "admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const user = req.user!;

  const [payment] = await db.update(paymentsTable).set({
    paymentStatus: "verified",
    verifiedBy: user.id,
  }).where(eq(paymentsTable.id, id)).returning();

  if (!payment) {
    res.status(404).json({ error: "Not Found", message: "Payment not found" });
    return;
  }

  await db.update(researchRequestsTable).set({ status: "payment_verified" }).where(eq(researchRequestsTable.id, payment.researchId));

  const research = await db.select({ researchTitle: researchRequestsTable.researchTitle, researcherId: researchRequestsTable.researcherId }).from(researchRequestsTable).where(eq(researchRequestsTable.id, payment.researchId)).limit(1);

  if (research.length) {
    await createNotification(research[0].researcherId, `Payment verified for "${research[0].researchTitle}". An adviser will be assigned soon.`);
  }

  await createAuditLog(user.id, `Verified payment ${id} for research ${payment.researchId}`);

  const research2 = await db.select({ researchTitle: researchRequestsTable.researchTitle }).from(researchRequestsTable).where(eq(researchRequestsTable.id, payment.researchId)).limit(1);
  res.json({ ...payment, researchTitle: research2[0]?.researchTitle, verifiedByName: user.name });
});

export default router;
