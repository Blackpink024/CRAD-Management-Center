import { Router } from "express";
import { db, auditLogsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth.js";
import type { AuthRequest } from "../lib/auth.js";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), async (req: AuthRequest, res) => {
  const { user_id, limit } = req.query;
  const limitNum = limit ? parseInt(limit as string) : 100;

  const allLogs = await db
    .select({
      id: auditLogsTable.id,
      userId: auditLogsTable.userId,
      action: auditLogsTable.action,
      timestamp: auditLogsTable.timestamp,
      userName: usersTable.name,
    })
    .from(auditLogsTable)
    .leftJoin(usersTable, eq(auditLogsTable.userId, usersTable.id))
    .orderBy(auditLogsTable.timestamp);

  let filtered = allLogs.reverse();
  if (user_id) filtered = filtered.filter(l => l.userId === parseInt(user_id as string));

  res.json(filtered.slice(0, limitNum));
});

export default router;
