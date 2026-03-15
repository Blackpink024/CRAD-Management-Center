import { Router } from "express";
import { db, researchRepositoryTable } from "@workspace/db";
import { requireAuth, requireRole } from "../lib/auth.js";
import type { AuthRequest } from "../lib/auth.js";
import { createAuditLog } from "../lib/notifications.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const items = await db.select().from(researchRepositoryTable).orderBy(researchRepositoryTable.approvedDate);
  res.json(items.reverse());
});

router.post("/", requireAuth, requireRole("staff", "admin"), async (req: AuthRequest, res) => {
  const { researchTitle, researcher, department, documentFile, researchId } = req.body;
  const user = req.user!;

  if (!researchTitle || !researcher || !department) {
    res.status(400).json({ error: "Bad Request", message: "researchTitle, researcher, and department are required" });
    return;
  }

  const [item] = await db.insert(researchRepositoryTable).values({
    researchTitle,
    researcher,
    department,
    documentFile,
    researchId,
  }).returning();

  await createAuditLog(user.id, `Added "${researchTitle}" to research repository`);
  res.status(201).json(item);
});

export default router;
