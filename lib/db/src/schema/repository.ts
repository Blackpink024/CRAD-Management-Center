import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const researchRepositoryTable = pgTable("research_repository", {
  id: serial("id").primaryKey(),
  researchTitle: text("research_title").notNull(),
  researcher: text("researcher").notNull(),
  department: text("department").notNull(),
  documentFile: text("document_file"),
  researchId: integer("research_id"),
  approvedDate: timestamp("approved_date").defaultNow().notNull(),
});

export const insertRepositoryItemSchema = createInsertSchema(researchRepositoryTable).omit({ id: true, approvedDate: true });
export type InsertRepositoryItem = z.infer<typeof insertRepositoryItemSchema>;
export type RepositoryItem = typeof researchRepositoryTable.$inferSelect;
