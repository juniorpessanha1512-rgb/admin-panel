import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { InsertUser, users, accessSessions, InsertAccessSession, capturedTokens, InsertCapturedToken, chatMessages, InsertChatMessage, uploads, InsertUpload, commandLogs, InsertCommandLog, systemSettings, InsertSystemSettings } from "../drizzle/schema";
import { ENV } from './_core/env';
import path from "path";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance
export async function getDb() {
  if (!_db) {
    try {
      // Usar um arquivo local para o SQLite
      const dbPath = path.resolve(process.cwd(), "data/sqlite.db");
      // Garantir que a pasta data existe (será tratada no index.ts ou via script)
      const sqlite = new Database(dbPath);
      _db = drizzle(sqlite);
      console.log("[Database] SQLite connected at:", dbPath);
    } catch (error) {
      console.warn("[Database] Failed to connect SQLite:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const existing = await getUserByOpenId(user.openId);
    
    if (existing) {
      const updateSet: Record<string, unknown> = {};
      if (user.name !== undefined) updateSet.name = user.name;
      if (user.email !== undefined) updateSet.email = user.email;
      if (user.loginMethod !== undefined) updateSet.loginMethod = user.loginMethod;
      if (user.lastSignedIn !== undefined) updateSet.lastSignedIn = user.lastSignedIn;
      if (user.role !== undefined) updateSet.role = user.role;
      
      await db.update(users).set(updateSet).where(eq(users.openId, user.openId));
    } else {
      const values = { ...user };
      if (user.openId === ENV.ownerOpenId) {
        values.role = 'admin';
      }
      await db.insert(users).values(values);
    }
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Queries para Access Sessions
export async function createAccessSession(data: InsertAccessSession) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(accessSessions).values(data);
}

export async function getAccessSessions(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(accessSessions).orderBy((t) => desc(t.createdAt)).limit(limit);
}

export async function getAccessSessionById(sessionId: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(accessSessions).where(eq(accessSessions.sessionId, sessionId)).limit(1);
  return result[0] || null;
}

export async function updateAccessSession(sessionId: string, data: Partial<InsertAccessSession>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(accessSessions).set(data).where(eq(accessSessions.sessionId, sessionId));
}

// Queries para Tokens Capturados
export async function createCapturedToken(data: InsertCapturedToken) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(capturedTokens).values(data);
}

export async function getTokensBySession(sessionId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(capturedTokens).where(eq(capturedTokens.sessionId, sessionId)).orderBy((t) => desc(t.createdAt));
}

// Queries para Chat
export async function createChatMessage(data: InsertChatMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(chatMessages).values(data);
}

export async function getChatMessages(sessionId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId)).orderBy((t) => t.createdAt);
}

// Queries para Uploads
export async function createUpload(data: InsertUpload) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(uploads).values(data);
}

export async function getUploadsBySession(sessionId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(uploads).where(eq(uploads.sessionId, sessionId));
}

// Queries para Command Logs
export async function createCommandLog(data: InsertCommandLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(commandLogs).values(data);
}

export async function getCommandLogs(sessionId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(commandLogs).where(eq(commandLogs.sessionId, sessionId)).orderBy((t) => desc(t.createdAt));
}

// Queries para Settings
export async function getOrCreateSettings(operatorId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(systemSettings).where(eq(systemSettings.operatorId, operatorId)).limit(1);
  if (existing.length > 0) return existing[0];
  await db.insert(systemSettings).values({ operatorId });
  const created = await db.select().from(systemSettings).where(eq(systemSettings.operatorId, operatorId)).limit(1);
  return created[0];
}

export async function updateSettings(operatorId: number, data: Partial<InsertSystemSettings>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(systemSettings).set(data).where(eq(systemSettings.operatorId, operatorId));
}
