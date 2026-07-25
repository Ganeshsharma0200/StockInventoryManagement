import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull().default("user"),
  avatar: text("avatar"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  name: true,
  role: true,
  avatar: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Dataset schema
export const datasets = pgTable("datasets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  userId: integer("user_id").notNull(),
  data: jsonb("data").notNull(),
  created: timestamp("created").notNull().defaultNow(),
  lastModified: timestamp("last_modified").notNull().defaultNow(),
  dataQuality: jsonb("data_quality"),
});

export const insertDatasetSchema = createInsertSchema(datasets).pick({
  name: true,
  description: true,
  userId: true,
  data: true,
  dataQuality: true,
});

export type InsertDataset = z.infer<typeof insertDatasetSchema>;
export type Dataset = typeof datasets.$inferSelect;

// Insight schema
export const insights = pgTable("insights", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  confidence: integer("confidence").notNull(),
  datasetId: integer("dataset_id").notNull(),
  created: timestamp("created").notNull().defaultNow(),
  source: text("source").notNull(),
  starred: boolean("starred").notNull().default(false),
});

export const insertInsightSchema = createInsertSchema(insights).pick({
  type: true,
  description: true,
  confidence: true,
  datasetId: true,
  source: true,
  starred: true,
});

export type InsertInsight = z.infer<typeof insertInsightSchema>;
export type Insight = typeof insights.$inferSelect;

// Message schema for chat
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  content: text("content").notNull(),
  role: text("role").notNull(), // 'user' or 'assistant'
  datasetId: integer("dataset_id"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  visualizationData: jsonb("visualization_data"),
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  userId: true,
  content: true,
  role: true,
  datasetId: true,
  visualizationData: true,
});

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Visualization schema
export const visualizations = pgTable("visualizations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'line', 'bar', 'pie', etc.
  config: jsonb("config").notNull(),
  datasetId: integer("dataset_id").notNull(),
  userId: integer("user_id").notNull(),
  created: timestamp("created").notNull().defaultNow(),
});

export const insertVisualizationSchema = createInsertSchema(visualizations).pick({
  name: true,
  type: true,
  config: true,
  datasetId: true,
  userId: true,
});

export type InsertVisualization = z.infer<typeof insertVisualizationSchema>;
export type Visualization = typeof visualizations.$inferSelect;
