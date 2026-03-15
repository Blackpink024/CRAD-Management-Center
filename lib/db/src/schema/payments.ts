import { pgTable, serial, text, timestamp, integer, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { researchRequestsTable } from "./research";

export const paymentsTable = pgTable("payments", {
  id: serial("id").primaryKey(),
  researchId: integer("research_id").notNull().references(() => researchRequestsTable.id),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  receiptFile: text("receipt_file"),
  paymentStatus: text("payment_status").notNull().default("pending"),
  verifiedBy: integer("verified_by").references(() => usersTable.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPaymentSchema = createInsertSchema(paymentsTable).omit({ id: true, createdAt: true });
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof paymentsTable.$inferSelect;
