"use client";

import { useSyncExternalStore } from "react";

export type GameTopUp = {
  id: string;
  gameName: string;
  points: number;
  // ราคาที่จ่ายจริง (หักจาก wallet)
  cost: number;
  at: number;
};

// แต้มที่เติมในแต่ละเกม — เก็บใน localStorage แบบเดียวกับ wallet.ts (demo ไม่มี backend)
const STORAGE_KEY = "pm-game-topups";
const CHANGE_EVENT = "game-topups-changed";
const MAX_RECORDS = 100;

let cache: GameTopUp[] | null = null;

function loadFromStorage(): GameTopUp[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GameTopUp =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as GameTopUp).id === "string" &&
        typeof (item as GameTopUp).gameName === "string" &&
        typeof (item as GameTopUp).points === "number" &&
        typeof (item as GameTopUp).cost === "number" &&
        typeof (item as GameTopUp).at === "number",
    );
  } catch {
    return [];
  }
}

// ต้องคืน array เดิมถ้าข้อมูลไม่เปลี่ยน ไม่งั้น useSyncExternalStore จะ render วนไม่จบ
function getSnapshot(): GameTopUp[] {
  if (!cache) cache = loadFromStorage();
  return cache;
}

const EMPTY_TOPUPS: GameTopUp[] = [];

function getServerSnapshot(): GameTopUp[] {
  return EMPTY_TOPUPS;
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  // "storage" คือ event เมื่อแท็บอื่นแก้ localStorage — ต้องเคลียร์ cache เพื่ออ่านค่าใหม่
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) cache = loadFromStorage();
    callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function commit(next: GameTopUp[]) {
  cache = next.slice(0, MAX_RECORDS);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // localStorage เต็มหรือถูกปิด — ยังคงใช้งานในหน้าปัจจุบันได้จาก cache
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useGameTopUps(): GameTopUp[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function getPoints(gameName: string) {
  return getSnapshot()
    .filter((topUp) => topUp.gameName === gameName)
    .reduce((sum, topUp) => sum + topUp.points, 0);
}

export function recordTopUp(topUp: Omit<GameTopUp, "id" | "at">) {
  commit([
    { ...topUp, id: crypto.randomUUID(), at: Date.now() },
    ...getSnapshot(),
  ]);
}
