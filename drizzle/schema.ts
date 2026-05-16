import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  openId: text("openId").notNull().unique(),
  name: text("name"),
  email: text("email"),
  loginMethod: text("loginMethod"),
  role: text("role").default("user").notNull(),
  createdAt: integer("createdAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: integer("updatedAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  lastSignedIn: integer("lastSignedIn", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const accessSessions = sqliteTable("access_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: text("sessionId").notNull().unique(),
  userId: integer("userId").notNull(),
  ipAddress: text("ipAddress").notNull(),
  country: text("country"),
  state: text("state"),
  city: text("city"),
  deviceType: text("deviceType").default("Desktop"),
  status: text("status").default("online"),
  currentScreen: text("currentScreen").default("Login"),
  capturedUsername: text("capturedUsername"),
  capturedPassword: text("capturedPassword"),
  operatorId: integer("operatorId"),
  createdAt: integer("createdAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: integer("updatedAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  lastActivityAt: integer("lastActivityAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const capturedTokens = sqliteTable("captured_tokens", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: text("sessionId").notNull(),
  token: text("token").notNull(),
  tokenType: text("tokenType").default("OTP"),
  status: text("status").default("pending"),
  createdAt: integer("createdAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: text("sessionId").notNull(),
  senderType: text("senderType").notNull(),
  message: text("message").notNull(),
  createdAt: integer("createdAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const systemSettings = sqliteTable("system_settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  operatorId: integer("operatorId").notNull(),
  blockSuspiciousAccess: integer("blockSuspiciousAccess", { mode: 'boolean' }).default(0),
  requireTwoFactor: integer("requireTwoFactor", { mode: 'boolean' }).default(0),
  notifyNewLogins: integer("notifyNewLogins", { mode: 'boolean' }).default(1),
  biaAvatarUrl: text("biaAvatarUrl"),
  createdAt: integer("createdAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: integer("updatedAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const uploads = sqliteTable("uploads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: text("sessionId").notNull(),
  uploadType: text("uploadType").notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileName: text("fileName"),
  createdAt: integer("createdAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const commandLogs = sqliteTable("command_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: text("sessionId").notNull(),
  commandType: text("commandType").notNull(),
  commandValue: text("commandValue"),
  operatorId: integer("operatorId").notNull(),
  createdAt: integer("createdAt", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});
