"use client";

import { toggleTheme } from "../lib/theme";

// ปุ่มสลับธีมสว่าง/มืด (พระจันทร์ = ตอนนี้สว่าง กดไปมืด, พระอาทิตย์ = ตอนนี้มืด กดไปสว่าง)
// ไม่ต้องอ่านสถานะใน React — สลับ icon ด้วย dark:hidden/dark:block ตาม class .dark บน <html>
// ซึ่งถูกใส่ก่อนหน้าแสดงผลด้วย script ใน layout.tsx จึงไม่มีปัญหา hydration
function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      title="สลับโหมดสว่าง/มืด"
      className="text-white transition hover:text-gray-300"
    >
      <MoonIcon />
      <SunIcon />
    </button>
  );
}

// แสดงเฉพาะเมื่อโหมดสว่าง (ใน .dark จะโดน dark:hidden ซ่อน)
const MoonIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-5 dark:hidden"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
    />
  </svg>
);

// แสดงเฉพาะเมื่อโหมดมืด
const SunIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="hidden size-5 dark:block"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
    />
  </svg>
);

export default ThemeToggle;
