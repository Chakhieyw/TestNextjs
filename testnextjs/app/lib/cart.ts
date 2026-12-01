"use client";

import { useSyncExternalStore } from "react";

export type CartItem = {
  productId: number;
  name: string;
  price: number;
  qty: number;
};

// เก็บใน localStorage — เป็นระบบ demo ไม่มี backend (แบบเดียวกับ wallet.ts)
const STORAGE_KEY = "pm-cart";
const CHANGE_EVENT = "cart-changed";

let cache: CartItem[] | null = null;

function loadFromStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as CartItem).productId === "number" &&
        typeof (item as CartItem).name === "string" &&
        typeof (item as CartItem).price === "number" &&
        typeof (item as CartItem).qty === "number",
    );
  } catch {
    return [];
  }
}

// ต้องคืน array เดิมถ้าข้อมูลไม่เปลี่ยน ไม่งั้น useSyncExternalStore จะ render วนไม่จบ
function getSnapshot(): CartItem[] {
  if (!cache) cache = loadFromStorage();
  return cache;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

const EMPTY_CART: CartItem[] = [];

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

function commit(next: CartItem[]) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage เต็มหรือถูกปิด — ยังคงใช้งานในหน้าปัจจุบันได้จาก cache
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function addToCart(product: { id: number; name: string; price: number }) {
  const cart = getSnapshot();
  const existing = cart.find((item) => item.productId === product.id);
  const next = existing
    ? cart.map((item) =>
        item.productId === product.id ? { ...item, qty: item.qty + 1 } : item,
      )
    : [
        ...cart,
        { productId: product.id, name: product.name, price: product.price, qty: 1 },
      ];
  commit(next);
}

export function setCartQty(productId: number, qty: number) {
  if (qty <= 0) {
    removeFromCart(productId);
    return;
  }
  commit(
    getSnapshot().map((item) =>
      item.productId === productId ? { ...item, qty } : item,
    ),
  );
}

export function removeFromCart(productId: number) {
  commit(getSnapshot().filter((item) => item.productId !== productId));
}

export function clearCart() {
  commit([]);
}
