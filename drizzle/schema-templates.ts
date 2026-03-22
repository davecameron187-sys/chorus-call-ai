import { int, mysqlTable, text, varchar, json, timestamp, boolean } from "drizzle-orm/mysql-core";

/**
 * Report Templates - Allows operators to create custom report layouts with branding
 */
export const reportTemplates = mysqlTable("reportTemplates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  
  // Branding
  companyName: varchar("companyName", { length: 255 }),
  logoUrl: text("logoUrl"),
  primaryColor: varchar("primaryColor", { length: 7 }), // Hex color
  secondaryColor: varchar("secondaryColor", { length: 7 }),
  accentColor: varchar("accentColor", { length: 7 }),
  
  // Metrics selection
  includeMetrics: json("includeMetrics").$type<{
    sentiment: boolean;
    engagement: boolean;
    inclusivity: boolean;
    speakers: boolean;
    trends: boolean;
    recommendations: boolean;
  }>().notNull(),
  
  // Layout configuration
  sections: json("sections").$type<Array<{
    id: string;
    type: "header" | "sentiment" | "engagement" | "inclusivity" | "speakers" | "trends" | "recommendations" | "custom";
    title: string;
    order: number;
    visible: boolean;
    customContent?: string;
  }>>().notNull(),
  
  // Template settings
  isDefault: boolean("isDefault").default(false),
  isPublic: boolean("isPublic").default(false),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReportTemplate = typeof reportTemplates.$inferSelect;
export type InsertReportTemplate = typeof reportTemplates.$inferInsert;

/**
 * Template Previews - Store preview data for templates
 */
export const templatePreviews = mysqlTable("templatePreviews", {
  id: int("id").autoincrement().primaryKey(),
  templateId: int("templateId").notNull(),
  previewHtml: text("previewHtml").notNull(),
  generatedAt: timestamp("generatedAt").defaultNow().notNull(),
});

export type TemplatePreview = typeof templatePreviews.$inferSelect;
export type InsertTemplatePreview = typeof templatePreviews.$inferInsert;
