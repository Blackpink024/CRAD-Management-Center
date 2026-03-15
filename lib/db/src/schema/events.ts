import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { researchRequestsTable } from "./research";

export const eventsTable = pgTable("events", {
  id: serial("id").primaryKey(),
  researchId: integer("research_id").references(() => researchRequestsTable.id),
  eventTitle: text("event_title").notNull(),
  eventDate: timestamp("event_date").notNull(),
  location: text("location"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEventSchema = createInsertSchema(eventsTable).omit({ id: true, createdAt: true });
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof eventsTable.$inferSelect;
