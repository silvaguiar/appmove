import * as SQLite from 'expo-sqlite'
import { DEFAULT_CONFIG, FlowConfig } from '../config/defaults'

let db: SQLite.SQLiteDatabase

export async function initDatabase() {
  db = await SQLite.openDatabaseAsync('move.db')

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      nome TEXT,
      fone TEXT,
      user_id TEXT,
      created_at TEXT,
      synced INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS answers (
      id TEXT PRIMARY KEY,
      session_id TEXT,
      question_key TEXT,
      question_label TEXT,
      answer TEXT,
      created_at TEXT,
      synced INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS app_config (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `)

  // Migração: adiciona user_id se ainda não existir
  try {
    await db.execAsync('ALTER TABLE sessions ADD COLUMN user_id TEXT')
  } catch {}

  // Seed default config if not exists, or migrate if questions lack 'type' field
  const existing = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_config WHERE key = ?', ['flow_config']
  )
  if (!existing) {
    await db.runAsync(
      'INSERT INTO app_config (key, value) VALUES (?, ?)',
      ['flow_config', JSON.stringify(DEFAULT_CONFIG)]
    )
  } else {
    const saved: FlowConfig = JSON.parse(existing.value)
    const needsMigration = saved.questions.some((q: any) => !('type' in q))
    if (needsMigration) {
      await db.runAsync(
        'INSERT OR REPLACE INTO app_config (key, value) VALUES (?, ?)',
        ['flow_config', JSON.stringify(DEFAULT_CONFIG)]
      )
    }
  }
}

// ─── Config ─────────────────────────────────────────────────────────────────

export async function getConfig(): Promise<FlowConfig> {
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_config WHERE key = ?', ['flow_config']
  )
  return row ? JSON.parse(row.value) : DEFAULT_CONFIG
}

export async function saveConfig(config: FlowConfig) {
  await db.runAsync(
    'INSERT OR REPLACE INTO app_config (key, value) VALUES (?, ?)',
    ['flow_config', JSON.stringify(config)]
  )
}

// ─── Sessions ────────────────────────────────────────────────────────────────

export async function createSession(id: string, nome: string, fone: string, userId: string): Promise<void> {
  await db.runAsync(
    'INSERT INTO sessions (id, nome, fone, user_id, created_at, synced) VALUES (?, ?, ?, ?, ?, 0)',
    [id, nome, fone, userId, new Date().toISOString()]
  )
}

export async function saveAnswer(
  id: string,
  sessionId: string,
  questionKey: string,
  questionLabel: string,
  answer: string
): Promise<void> {
  await db.runAsync(
    'INSERT INTO answers (id, session_id, question_key, question_label, answer, created_at, synced) VALUES (?, ?, ?, ?, ?, ?, 0)',
    [id, sessionId, questionKey, questionLabel, answer, new Date().toISOString()]
  )
}

// ─── Sync Queue ──────────────────────────────────────────────────────────────

export async function getUnsyncedSessions() {
  return db.getAllAsync<{
    id: string; nome: string; fone: string; user_id: string; created_at: string
  }>('SELECT * FROM sessions WHERE synced = 0')
}

export async function getAnswersForSession(sessionId: string) {
  return db.getAllAsync<{
    id: string; session_id: string; question_key: string;
    question_label: string; answer: string; created_at: string
  }>('SELECT * FROM answers WHERE session_id = ? AND synced = 0', [sessionId])
}

export async function markSessionSynced(id: string) {
  await db.runAsync('UPDATE sessions SET synced = 1 WHERE id = ?', [id])
}

export async function markAnswersSynced(sessionId: string) {
  await db.runAsync('UPDATE answers SET synced = 1 WHERE session_id = ?', [sessionId])
}

// ─── Data Viewer ─────────────────────────────────────────────────────────────

export async function getAllSessions() {
  return db.getAllAsync<{
    id: string; nome: string; fone: string; created_at: string; synced: number
  }>('SELECT * FROM sessions ORDER BY created_at DESC LIMIT 100')
}

export async function getSessionAnswers(sessionId: string) {
  return db.getAllAsync<{
    question_key: string; question_label: string; answer: string
  }>('SELECT question_key, question_label, answer FROM answers WHERE session_id = ?', [sessionId])
}

export async function getTotalCount(): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM sessions')
  return row?.count ?? 0
}

export async function getUnsyncedCount(): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM sessions WHERE synced = 0')
  return row?.count ?? 0
}
