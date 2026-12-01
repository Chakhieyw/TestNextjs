import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Card } from "./types";

type CardRow = {
  id: string;
  message: string;
  theme_id: string;
  created_at: string;
};

// เก็บ connection ไว้บน globalThis เพื่อไม่ให้ dev/HMR เปิดไฟล์ซ้ำหลายรอบ
const globalForDb = globalThis as unknown as { __cardsDb?: DatabaseSync };

const DB_PATH =
  process.env.CARDS_DB_PATH ?? join(process.cwd(), "data", "cards.db");

function getDb(): DatabaseSync {
  if (globalForDb.__cardsDb) return globalForDb.__cardsDb;

  mkdirSync(dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cards (
      id         TEXT PRIMARY KEY,
      message    TEXT NOT NULL,
      theme_id   TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS cards_created_at_idx
      ON cards (created_at DESC);
  `);

  globalForDb.__cardsDb = db;
  return db;
}

function toCard(row: CardRow): Card {
  return {
    id: row.id,
    message: row.message,
    themeId: row.theme_id,
    createdAt: row.created_at,
  };
}

export function listCards(limit = 200): Card[] {
  const rows = getDb()
    .prepare(
      `SELECT id, message, theme_id, created_at
         FROM cards
        ORDER BY created_at DESC, rowid DESC
        LIMIT ?`,
    )
    .all(limit) as CardRow[];

  return rows.map(toCard);
}

export function insertCard(input: {
  message: string;
  themeId: string;
}): Card {
  const card: Card = {
    id: crypto.randomUUID(),
    message: input.message,
    themeId: input.themeId,
    createdAt: new Date().toISOString(),
  };

  getDb()
    .prepare(
      `INSERT INTO cards (id, message, theme_id, created_at)
       VALUES (?, ?, ?, ?)`,
    )
    .run(card.id, card.message, card.themeId, card.createdAt);

  return card;
}

export function removeCard(id: string): boolean {
  const result = getDb().prepare("DELETE FROM cards WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function countCards(): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS total FROM cards")
    .get() as { total: number };
  return Number(row.total);
}
