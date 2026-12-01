"use client";

import { useSyncExternalStore } from "react";

export type UserGame = {
  id: number;
  name: string;
  price: number;
  description: string;
  // data URL ของรูปที่ผู้ใช้อัปโหลด ("" = ใช้รูป default)
  image: string;
  createdAt: number;
};

// เกมที่ผู้ใช้ตั้งขายเอง — เก็บใน localStorage แบบเดียวกับ wallet.ts / cart.ts (demo ไม่มี backend)
const STORAGE_KEY = "pm-user-games";
const CHANGE_EVENT = "user-games-changed";

const EMPTY_GAMES: UserGame[] = [];

let cache: UserGame[] | null = null;

function loadFromStorage(): UserGame[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is UserGame =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as UserGame).id === "number" &&
          typeof (item as UserGame).name === "string" &&
          typeof (item as UserGame).price === "number" &&
          typeof (item as UserGame).description === "string" &&
          typeof (item as UserGame).createdAt === "number",
      )
      // เกมที่บันทึกไว้ก่อนเพิ่มช่องรูปจะไม่มี field image
      .map((item) => ({ ...item, image: typeof item.image === "string" ? item.image : "" }));
  } catch {
    return [];
  }
}

// ต้องคืน array เดิมถ้าข้อมูลไม่เปลี่ยน ไม่งั้น useSyncExternalStore จะ render วนไม่จบ
function getSnapshot(): UserGame[] {
  if (!cache) cache = loadFromStorage();
  return cache;
}

function getServerSnapshot(): UserGame[] {
  return EMPTY_GAMES;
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

function commit(next: UserGame[]) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage เต็มหรือถูกปิด — ยังคงใช้งานในหน้าปัจจุบันได้จาก cache
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useUserGames(): UserGame[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function listGame(game: {
  name: string;
  price: number;
  description: string;
  image: string;
}) {
  const next = [
    ...getSnapshot(),
    // id เริ่มจาก 100000 เพื่อไม่ชนกับ id ของสินค้าหลัก (1, 2, 3)
    { ...game, id: 100000 + Date.now(), createdAt: Date.now() },
  ];
  commit(next);
  return next;
}

export function isUserGame(id: number) {
  return getSnapshot().some((game) => game.id === id);
}

export function removeGame(id: number) {
  commit(getSnapshot().filter((game) => game.id !== id));
}
