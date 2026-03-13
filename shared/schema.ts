import { pgTable, text, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// --- Organizations ---
export const organizations = pgTable("organizations", {
  id:        serial("id").primaryKey(),
  name:      text("name").notNull(),
  mission:   text("mission"),
  logoUrl:   text("logo_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

// --- Roles ---
export const roles = pgTable("roles", {
  id:               serial("id").primaryKey(),
  orgId:            integer("org_id").notNull(),
  title:            text("title").notNull(),
  description:      text("description"),
  currentMemberId:  integer("current_member_id"),
  isActive:         boolean("is_active").default(true),
  termStart:        text("term_start"),
  termEnd:          text("term_end"),
  completionRate:   integer("completion_rate").default(0),
  createdAt:        timestamp("created_at").defaultNow(),
});

// --- Members ---
export const members = pgTable("members", {
  id:             serial("id").primaryKey(),
  orgId:          integer("org_id").notNull(),
  name:           text("name").notNull(),
  email:          text("email").notNull(),
  avatarInitials: text("avatar_initials"),
  status:         text("status").notNull().default("active"),
  userRole:       text("user_role"),
  joinedAt:       timestamp("joined_at").defaultNow(),
  bio:            text("bio"),
});

// --- Tasks ---
export const tasks = pgTable("tasks", {
  id:          serial("id").primaryKey(),
  orgId:       integer("org_id").notNull(),
  roleId:      integer("role_id").notNull(),
  title:       text("title").notNull(),
  description: text("description"),
  status:      text("status").notNull().default("pending"),
  priority:    text("priority").notNull().default("medium"),
  createdAt:   timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// --- Handoffs ---
export const handoffs = pgTable("handoffs", {
  id:                serial("id").primaryKey(),
  orgId:             integer("org_id").notNull(),
  roleId:            integer("role_id").notNull(),
  outgoingMemberId:  integer("outgoing_member_id"),
  incomingMemberId:  integer("incoming_member_id"),
  status:            text("status").notNull().default("pending"),
  initiatedAt:       text("initiated_at"),
  completedAt:       text("completed_at"),
  achievements:      text("achievements"),
  nextSteps:         text("next_steps"),
  departureReason:   text("departure_reason"),
  notes:             text("notes"),
  outgoingApproved:  boolean("outgoing_approved").default(false),
  incomingApproved:  boolean("incoming_approved").default(false),
});

// --- Templates ---
export const templates = pgTable("templates", {
  id:           serial("id").primaryKey(),
  orgId:        integer("org_id").notNull(),
  title:        text("title").notNull(),
  description:  text("description"),
  defaultTasks: text("default_tasks").notNull().default("[]"),  // JSON string
  createdAt:    timestamp("created_at").defaultNow(),
});

// --- Insert schemas ---
export const insertRoleSchema     = createInsertSchema(roles).omit({ id: true, createdAt: true });
export const insertMemberSchema   = createInsertSchema(members).omit({ id: true, joinedAt: true });
export const insertTaskSchema     = createInsertSchema(tasks).omit({ id: true, createdAt: true, completedAt: true });
export const insertHandoffSchema  = createInsertSchema(handoffs).omit({ id: true });
export const insertTemplateSchema = createInsertSchema(templates).omit({ id: true, createdAt: true });

// --- Types ---
export type Organization  = typeof organizations.$inferSelect;
export type Role          = typeof roles.$inferSelect;
export type Member        = typeof members.$inferSelect;
export type Task          = typeof tasks.$inferSelect;
export type Handoff       = typeof handoffs.$inferSelect;
export type Template      = typeof templates.$inferSelect;

export type InsertRole     = z.infer<typeof insertRoleSchema>;
export type InsertMember   = z.infer<typeof insertMemberSchema>;
export type InsertTask     = z.infer<typeof insertTaskSchema>;
export type InsertHandoff  = z.infer<typeof insertHandoffSchema>;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;

// --- User role enum (for members) ---
export const USER_ROLES = [
  "president",
  "vp",
  "treasurer",
  "secretary",
  "committee_chair",
  "general_member",
  "advisor",
  "alumni",
] as const;

export type UserRole = typeof USER_ROLES[number];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  president:       "President",
  vp:              "Vice President",
  treasurer:       "Treasurer",
  secretary:       "Secretary",
  committee_chair: "Committee Chair",
  general_member:  "General Member",
  advisor:         "Advisor",
  alumni:          "Alumni",
};

export const USER_ROLE_TIER: Record<UserRole, "executive" | "board" | "committee" | "general"> = {
  president:       "executive",
  vp:              "executive",
  treasurer:       "board",
  secretary:       "board",
  committee_chair: "committee",
  general_member:  "general",
  advisor:         "general",
  alumni:          "general",
};
