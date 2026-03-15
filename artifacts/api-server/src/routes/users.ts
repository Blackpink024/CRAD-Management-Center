import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth.js";
import type { AuthRequest } from "../lib/auth.js";
import { createAuditLog } from "../lib/notifications.js";
import { hashPassword } from "./auth.js";

const router = Router();

router.get("/", requireAuth, requireRole("admin", "staff"), async (req: AuthRequest, res) => {
  const { role } = req.query;
  let query = db.select({
    id: usersTable.id,
    name: usersTable.name,
    email: usersTable.email,
    role: usersTable.role,
    department: usersTable.department,
    createdAt: usersTable.createdAt,
  }).from(usersTable);

  const results = await query;
  const filtered = role ? results.filter(u => u.role === role) : results;
  res.json(filtered);
});

router.post("/", requireAuth, requireRole("admin"), async (req: AuthRequest, res) => {
  const { name, email, password, role, department } = req.body;
  if (!name || !email || !password || !role) {
    res.status(400).json({ error: "Bad Request", message: "name, email, password, and role are required" });
    return;
  }
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length) {
    res.status(409).json({ error: "Conflict", message: "Email already exists" });
    return;
  }
  const passwordHash = hashPassword(password);
  const [newUser] = await db.insert(usersTable).values({ name, email, passwordHash, role, department }).returning();
  await createAuditLog(req.user!.id, `Created user ${name} with role ${role}`);
  res.status(201).json({
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    department: newUser.department,
    createdAt: newUser.createdAt,
  });
});

router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const users = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!users.length) {
    res.status(404).json({ error: "Not Found", message: "User not found" });
    return;
  }
  const u = users[0];
  res.json({ id: u.id, name: u.name, email: u.email, role: u.role, department: u.department, createdAt: u.createdAt });
});

router.put("/:id", requireAuth, requireRole("admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const { name, email, role, department } = req.body;
  const [updated] = await db.update(usersTable).set({ name, email, role, department }).where(eq(usersTable.id, id)).returning();
  if (!updated) {
    res.status(404).json({ error: "Not Found", message: "User not found" });
    return;
  }
  await createAuditLog(req.user!.id, `Updated user ${updated.name}`);
  res.json({ id: updated.id, name: updated.name, email: updated.email, role: updated.role, department: updated.department, createdAt: updated.createdAt });
});

router.delete("/:id", requireAuth, requireRole("admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const [deleted] = await db.delete(usersTable).where(eq(usersTable.id, id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Not Found", message: "User not found" });
    return;
  }
  await createAuditLog(req.user!.id, `Deleted user ${deleted.name}`);
  res.json({ success: true, message: "User deleted" });
});

export default router;
