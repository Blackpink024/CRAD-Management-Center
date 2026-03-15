import { Router } from "express";
import { db, researchRequestsTable, usersTable, eventsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth.js";
import type { AuthRequest } from "../lib/auth.js";

const router = Router();

router.get("/summary", requireAuth, requireRole("admin", "staff"), async (req: AuthRequest, res) => {
  const requests = await db.select({ status: researchRequestsTable.status }).from(researchRequestsTable);
  const totalRequests = requests.length;
  const pendingPayment = requests.filter(r => r.status === "pending_payment").length;
  const paymentVerified = requests.filter(r => r.status === "payment_verified").length;
  const underReview = requests.filter(r => r.status === "under_review").length;
  const approved = requests.filter(r => r.status === "approved").length;
  const rejected = requests.filter(r => r.status === "rejected").length;

  const users = await db.select({ role: usersTable.role }).from(usersTable);
  const totalUsers = users.length;
  const totalAdvisers = users.filter(u => u.role === "adviser").length;

  const events = await db.select({ id: eventsTable.id }).from(eventsTable);
  const totalEvents = events.length;

  const reviewed = approved + rejected;
  const approvalRate = reviewed > 0 ? Math.round((approved / reviewed) * 100) : 0;
  const rejectionRate = reviewed > 0 ? Math.round((rejected / reviewed) * 100) : 0;

  res.json({
    totalRequests,
    pendingPayment,
    paymentVerified,
    underReview,
    approved,
    rejected,
    totalUsers,
    totalAdvisers,
    totalEvents,
    approvalRate,
    rejectionRate,
  });
});

export default router;
