"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

function hasSessionCookie() {
  return document.cookie
    .split("; ")
    .some((cookie) => cookie.startsWith("session="));
}

// cookie ไม่มี event แจ้งเตือนการเปลี่ยนแปลง และ app นี้ reload ทั้งหน้าทุกครั้งที่ login/logout
// จึงแค่ re-read ค่าใหม่เมื่อมีการ render พอ
const subscribeToCookie = () => () => {};

type NavLinkProps = {
  href: string;
  label: string;
  iconPath: string;
};

// ใช้ path ของ Heroicons (outline) แทนการติดตั้ง library เพิ่ม
function NavLink({ href, label, iconPath }: NavLinkProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 text-white hover:text-gray-300"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d={iconPath} />
      </svg>
      {label}
    </Link>
  );
}

function Navbar() {
  // อ่านสถานะจาก cookie ตอน render บน client — ฝั่ง server ให้เป็น false กัน hydration mismatch
  const loggedIn = useSyncExternalStore(
    subscribeToCookie,
    () => hasSessionCookie(),
    () => false,
  );

  const handleLogout = () => {
    document.cookie = "session=; path=/; max-age=0; samesite=lax";
    window.location.replace("/login");
  };

  return (
    <nav className="bg-gray-800 p-4">
      <ul className="flex space-x-4">
        <li>
          <NavLink
            href="/"
            label="Home"
            iconPath="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75"
          />
        </li>
        <li>
          <NavLink
            href="/about"
            label="About"
            iconPath="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
          />
        </li>
        <li>
          <NavLink
            href="/Products"
            label="Products"
            iconPath="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
          />
        </li>
        <li>
          <NavLink
            href="/counter"
            label="Counter"
            iconPath="M15.75 15.75V18m-7.5-6.75c.83.0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5S6 13.58 6 12.75s.67-1.5 1.5-1.5m7.5 0c.83.0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5M18.75 12H5.25m12.75 0a.75.75 0 0 0 0-1.5H5.25a.75.75 0 0 0 0 1.5m12.75 0v7.5a1.5 1.5 0 0 1-1.5 1.5h-9a1.5 1.5 0 0 1-1.5-1.5v-7.5"
          />
        </li>
        <li>
          <NavLink
            href="/myfavorite"
            label="My Favorite"
            iconPath="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
          />
        </li>
        <li className="ml-auto">
          {loggedIn ? (
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              className="text-white hover:text-gray-300"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" />
                <path d="M9 12h12l-3 -3" />
                <path d="M18 15l3 -3" />
              </svg>
            </button>
          ) : (
            <Link
              href="/login"
              aria-label="Login"
              className="text-white hover:text-gray-300"
            >
              {/* ไอคอนเดียวกันแต่กลับด้าน = ลูกศรวิ่งเข้าประตู (login) */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="-scale-x-100"
              >
                <path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" />
                <path d="M9 12h12l-3 -3" />
                <path d="M18 15l3 -3" />
              </svg>
            </Link>
          )}
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;
