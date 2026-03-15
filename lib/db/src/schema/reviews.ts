import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { researchRequestsTable } from "./research";

export const reviewsTable = pgTable("reviews", {
  id: serial("id").primaryKey(),
  researchId: integer("research_id").notNull().references(() => researchRequestsTable.id),
  adviserId: integer("adviser_id").notNull().references(() => usersTable.id),
  feedback: text("feedback"),
  decision: text("decision").notNull().default("pending"),
  reviewDate: timestamp("review_date").defaultNow().notNull(),
});

export const insertReviewSchema = createInsertSchema(reviewsTable).omit({ id: true, reviewDate: true });
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviewsTable.$inferSelect;
