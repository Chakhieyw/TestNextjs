"use client";

import { useSyncExternalStore } from "react";
import { isUserGame } from "./games";

export type Transaction = {
  id: string;
  kind: "topup" | "purchase";
  // จำนวนเงินที่เคลื่อนไหว (บวก = เติมเงิน, ลบ = ซื้อสินค้า)
  amount: number;
  label: string;
  // มีเฉพาะรายการซื้อสินค้า
  productId?: number;
  at: number;
};

type WalletData = {
  balance: number;
  transactions: Transaction[];
};

// เก็บใน localStorage — เป็นระบบ demo ไม่มี backend
// ถ้าต่อกับ backend จริง ให้เปลี่ยนแค่ฟังก์ชันด้านล่างนี้เป็น fetch ไป API
const STORAGE_KEY = "pm-wallet";
const CHANGE_EVENT = "wallet-changed";
const MAX_TRANSACTIONS = 50;

const EMPTY_WALLET: WalletData = { balance: 0, transactions: [] };

let cache: WalletData | null = null;

function loadFromStorage(): WalletData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_WALLET;
    const parsed = JSON.parse(raw) as Partial<WalletData>;
    return {
      balance: typeof parsed.balance === "number" ? parsed.balance : 0,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
    };
  } catch {
    return EMPTY_WALLET;
  }
}

// ต้องคืน object เดิมถ้าข้อมูลไม่เปลี่ยน ไม่งั้น useSyncExternalStore จะ render วนไม่จบ
function getSnapshot(): WalletData {
  if (!cache) cache = loadFromStorage();
  return cache;
}

function getServerSnapshot(): WalletData {
  return EMPTY_WALLET;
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

function commit(next: WalletData) {
  const transactions = next.transactions.slice(0, MAX_TRANSACTIONS);
  cache = { balance: next.balance, transactions };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // localStorage เต็มหรือถูกปิด — ยังคงใช้งานในหน้าปัจจุบันได้จาก cache
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useWallet(): WalletData {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function topUp(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) return;
  const wallet = getSnapshot();
  commit({
    balance: wallet.balance + amount,
    transactions: [
      {
        id: crypto.randomUUID(),
        kind: "topup",
        amount,
        label: "เติมเงิน",
        at: Date.now(),
      },
      ...wallet.transactions,
    ],
  });
}

export function purchase(product: { id: number; name: string; price: number }) {
  const wallet = getSnapshot();
  const owned = wallet.transactions.some(
    (tx) => tx.kind === "purchase" && tx.productId === product.id,
  );
  // ผู้ที่วางขายเกมเองซื้อเกมตัวเองไม่ได้
  const isSeller = isUserGame(product.id);
  if (owned || isSeller || wallet.balance < product.price) return false;

  commit({
    balance: wallet.balance - product.price,
    transactions: [
      {
        id: crypto.randomUUID(),
        kind: "purchase",
        amount: -product.price,
        label: product.name,
        productId: product.id,
        at: Date.now(),
      },
      ...wallet.transactions,
    ],
  });
  return true;
}

export function formatMoney(amount: number) {
  return `$${amount.toFixed(2)}`;
}

// หักเงินสำหรับรายการที่ไม่ใช่การซื้อสินค้า เช่น เติมแต้มเกม
export function spend(amount: number, label: string) {
  const wallet = getSnapshot();
  if (!Number.isFinite(amount) || amount <= 0 || wallet.balance < amount) {
    return false;
  }
  commit({
    balance: wallet.balance - amount,
    transactions: [
      {
        id: crypto.randomUUID(),
        kind: "purchase",
        amount: -amount,
        label,
        at: Date.now(),
      },
      ...wallet.transactions,
    ],
  });
  return true;
}
