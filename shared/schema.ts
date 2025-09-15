import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const mcrFiles = pgTable("mcr_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  originalName: text("original_name").notNull(),
  content: text("content").notNull(),
  humanizedContent: text("humanized_content"),
  size: integer("size").notNull(),
  commandCount: integer("command_count").notNull(),
  delayCount: integer("delay_count").notNull(),
  status: text("status").notNull().default("uploaded"), // uploaded, processing, completed, error
  variationsApplied: integer("variations_applied").default(0),
  delaysModified: integer("delays_modified").default(0),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  processedAt: timestamp("processed_at"),
});

export const insertMcrFileSchema = createInsertSchema(mcrFiles).omit({
  id: true,
  uploadedAt: true,
  processedAt: true,
});

export type InsertMcrFile = z.infer<typeof insertMcrFileSchema>;
export type McrFile = typeof mcrFiles.$inferSelect;

// MCR Command interface for parsing
export interface McrCommand {
  line: number;
  type: 'KEY' | 'DELAY' | 'TEXT' | 'MOUSE' | 'UNKNOWN';
  value: string;
  original: string;
}

// File processing result
export interface ProcessingResult {
  success: boolean;
  variationsApplied: number;
  delaysModified: number;
  error?: string;
}
