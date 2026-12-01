"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useCart } from "../lib/cart";
import ThemeToggle from "./ThemeToggle";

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
  badge?: number;
};

// ใช้ path ของ Heroicons (outline) แทนการติดตั้ง library เพิ่ม
function NavLink({ href, label, iconPath, badge = 0 }: NavLinkProps) {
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
      {badge > 0 && (
        <span className="rounded-full bg-blue-50 dark:bg-blue-500/100 px-1.5 text-xs font-bold leading-5 text-white tabular-nums">
          {badge}
        </span>
      )}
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

  const cart = useCart();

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
        {/* <li>
          <NavLink
            href="/counter"
            label="Counter"
            iconPath="M15.75 15.75V18m-7.5-6.75c.83.0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5S6 13.58 6 12.75s.67-1.5 1.5-1.5m7.5 0c.83.0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5M18.75 12H5.25m12.75 0a.75.75 0 0 0 0-1.5H5.25a.75.75 0 0 0 0 1.5m12.75 0v7.5a1.5 1.5 0 0 1-1.5 1.5h-9a1.5 1.5 0 0 1-1.5-1.5v-7.5"
          />
        </li> */}
        {/* <li>
          <NavLink
            href="/myfavorite"
            label="My Favorite"
            iconPath="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
          />
        </li> */}
        <li>
          <NavLink
            href="/topup"
            label="Top Up"
            iconPath="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"
          />
        </li>
        <li>
          <NavLink
            href="/cart"
            label="Cart"
            badge={cart.length}
            iconPath="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
          />
        </li>
        <li>
          <NavLink
            href="/mygames"
            label="My Games"
            iconPath="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0"
          />
        </li>
        <li>
          <NavLink
            href="/sell"
            label="Sell Game"
            iconPath="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
          />
        </li>
        <li>
          <NavLink
            href="/topup-game"
            label="Top Up Game"
            iconPath="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"
          />
        </li>
        <li className="ml-auto flex items-center gap-3">
          <ThemeToggle />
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
