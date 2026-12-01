"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useWallet, formatMoney } from "./lib/wallet";
import { useCart } from "./lib/cart";
import { useUserGames } from "./lib/games";
import { useGameTopUps } from "./lib/topups";

// เมนูลัดบน Dashboard
const quickLinks = [
  {
    href: "/Products",
    label: "Products",
    description: "เลือกซื้อเกมในร้าน",
    iconPath: "M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z",
  },
  {
    href: "/cart",
    label: "Cart",
    description: "ตะกร้าสินค้าของคุณ",
    iconPath: "M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z",
  },
  {
    href: "/topup",
    label: "Top Up",
    description: "เติมเงินเข้า wallet",
    iconPath: "M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z",
  },
  {
    href: "/mygames",
    label: "My Games",
    description: "เกมในคลังของคุณ",
    iconPath: "M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0",
  },
  {
    href: "/topup-game",
    label: "Top Up Game",
    description: "เติมแต้มในเกม",
    iconPath: "m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z",
  },
  {
    href: "/sell",
    label: "Sell Game",
    description: "วางขายเกมของคุณ",
    iconPath: "M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  },
];

function StatCard({
  label,
  value,
  iconPath,
  accent,
}: {
  label: string;
  value: string;
  iconPath: string;
  accent: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white dark:bg-gray-900 p-5 shadow-md shadow-gray-200/60 dark:shadow-gray-900/40">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${accent}`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d={iconPath} />
        </svg>
      </span>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="mt-0.5 text-xl font-bold text-gray-900 dark:text-gray-100 tabular-nums">
          {value}
        </p>
      </div>
    </div>
  );
}

function QuickLinkCard({
  href,
  label,
  description,
  iconPath,
}: (typeof quickLinks)[number] & { children?: ReactNode }) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-md shadow-gray-200/60 dark:shadow-gray-900/40 transition hover:border-blue-200 dark:hover:border-blue-500/50 hover:shadow-lg"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500 transition group-hover:bg-blue-500 group-hover:text-white">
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
      </span>
      <p className="mt-3 font-semibold text-gray-900 dark:text-gray-100">{label}</p>
      <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </Link>
  );
}

function Dashboard() {
  const wallet = useWallet();
  const cart = useCart();
  const userGames = useUserGames();
  const topUps = useGameTopUps();

  // เกมที่ซื้อไว้ = จำนวน product id เฉพาะในรายการซื้อ
  const ownedGames = new Set(
    wallet.transactions
      .filter((tx) => tx.kind === "purchase" && tx.productId !== undefined)
      .map((tx) => tx.productId),
  );
  const totalPoints = topUps.reduce((sum, topUp) => sum + topUp.points, 0);

  return (
    <main className="flex-1 bg-gray-50 dark:bg-gray-950 px-6 py-12">
      <div className="mx-auto w-full max-w-5xl">
        {/* หัว Dashboard */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              ภาพรวมร้านค้าของคุณ — เงิน ตะกร้า เกม และแต้มทั้งหมด
            </p>
          </div>
          <Link
            href="/Products"
            className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600"
          >
            + เลือกซื้อเกม
          </Link>
        </div>

        {/* การ์ดสถิติ */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="ยอดเงินใน wallet"
            value={formatMoney(wallet.balance)}
            iconPath="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"
            accent="bg-gradient-to-br from-blue-500 to-indigo-500"
          />
          <StatCard
            label="สินค้าในตะกร้า"
            value={`${cart.length} ชิ้น`}
            iconPath="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
            accent="bg-gradient-to-br from-violet-500 to-purple-500"
          />
          <StatCard
            label="เกมในคลัง"
            value={`${ownedGames.size} เกม`}
            iconPath="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0"
            accent="bg-gradient-to-br from-emerald-500 to-teal-500"
          />
          <StatCard
            label="แต้มสะสมในเกม"
            value={totalPoints.toLocaleString()}
            iconPath="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"
            accent="bg-gradient-to-br from-amber-500 to-orange-500"
          />
        </div>

        {/* เมนูลัด */}
        <h2 className="mt-10 text-lg font-semibold text-gray-900 dark:text-gray-100">ทางลัด</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((link) => (
            <QuickLinkCard key={link.href} {...link} />
          ))}
        </div>

        {/* ธุรกรรมล่าสุด */}
        <h2 className="mt-10 text-lg font-semibold text-gray-900 dark:text-gray-100">
          ธุรกรรมล่าสุด
        </h2>
        <div className="mt-4 rounded-2xl bg-white dark:bg-gray-900 shadow-md shadow-gray-200/60 dark:shadow-gray-900/40">
          {wallet.transactions.length === 0 ? (
            <p className="px-6 py-6 text-sm text-gray-500 dark:text-gray-400">
              ยังไม่มีรายการ — เริ่มด้วยการ{" "}
              <Link href="/topup" className="font-medium text-blue-500 hover:underline">
                เติมเงิน
              </Link>{" "}
              แล้วไปเลือกซื้อเกมได้เลย
            </p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {wallet.transactions.slice(0, 5).map((tx) => (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-4 px-6 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900 dark:text-gray-100">{tx.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(tx.at).toLocaleString("th-TH")}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-semibold tabular-nums ${
                      tx.amount >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"
                    }`}
                  >
                    {tx.amount >= 0 ? "+" : "-"}
                    {formatMoney(Math.abs(tx.amount))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* เกมที่ผู้ใช้วางขาย */}
        {userGames.length > 0 && (
          <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
            คุณกำลังวางขาย {userGames.length} เกม —{" "}
            <Link href="/sell" className="font-medium text-blue-500 hover:underline">
              จัดการได้ที่หน้า Sell Game
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}

export default Dashboard;
