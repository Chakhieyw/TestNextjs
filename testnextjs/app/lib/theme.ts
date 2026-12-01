"use client";

import { useSyncExternalStore } from "react";

// ธีมสว่าง/มืด — เก็บใน localStorage และควบคุม class .dark บน <html>
// (globals.css ประกาศ @custom-variant dark ให้ dark: ทำงานกับ class นี้)
type Theme = "light" | "dark";

const STORAGE_KEY = "pm-theme";
const CHANGE_EVENT = "theme-changed";

let cache: Theme | null = null;

function loadTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "dark" || stored === "light" ? stored : "light";
  } catch {
    return "light";
  }
}

function getSnapshot(): Theme {
  if (!cache) cache = loadTheme();
  return cache;
}

const LIGHT: Theme = "light";

function getServerSnapshot(): Theme {
  return LIGHT;
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  // แท็บอื่นเปลี่ยนธีม — อ่านค่าใหม่และ apply ให้ <html> ของแท็บนี้ด้วย
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cache = loadTheme();
      applyTheme(cache);
    }
    callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

function setTheme(theme: Theme) {
  cache = theme;
  applyTheme(theme);
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // localStorage ใช้ไม่ได้ — เปลี่ยนธีมได้แค่ในหน้าปัจจุบัน
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function toggleTheme() {
  setTheme(getSnapshot() === "dark" ? "light" : "dark");
}
