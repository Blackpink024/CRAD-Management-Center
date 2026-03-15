import { pgTable, serial, text, timestamp, integer, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const researchRequestsTable = pgTable("research_requests", {
  id: serial("id").primaryKey(),
  researcherId: integer("researcher_id").notNull().references(() => usersTable.id),
  researchTitle: text("research_title").notNull(),
  department: text("department").notNull(),
  description: text("description").notNull(),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  proposalFile: text("proposal_file"),
  status: text("status").notNull().default("pending_payment"),
  assignedAdviser: integer("assigned_adviser").references(() => usersTable.id),
  defenseScheduledAt: timestamp("defense_scheduled_at"),
  defenseGrade: text("defense_grade"),
  defenseProofFile: text("defense_proof_file"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertResearchRequestSchema = createInsertSchema(researchRequestsTable).omit({ id: true, createdAt: true });
export type InsertResearchRequest = z.infer<typeof insertResearchRequestSchema>;
export type ResearchRequest = typeof researchRequestsTable.$inferSelect;
