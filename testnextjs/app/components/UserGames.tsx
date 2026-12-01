"use client";

import Link from "next/link";
import GameImage from "./GameImage";
import { useUserGames } from "../lib/games";

// เกมที่ผู้ใช้ตั้งขายเอง (จากหน้า /sell) — แสดงต่อจากสินค้าหลักในหน้า Products
function UserGames() {
  const games = useUserGames();

  if (games.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">เกมจากผู้ใช้</h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        เกมที่สมาชิกตั้งขายเอง ต้องการขายเกม?
        <Link
          href="/sell"
          className="ml-1 font-semibold text-blue-500 hover:underline"
        >
          ขายเกมที่นี่
        </Link>
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((game) => (
          <div
            key={game.id}
            className="flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-md shadow-gray-200/60 dark:shadow-gray-900/40 transition hover:shadow-lg"
          >
            <GameImage
              src={game.image}
              alt={game.name}
              className="h-40 w-full object-cover"
            />
            <div className="flex flex-1 flex-col p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{game.name}</h3>
              <p className="mt-2 bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-lg font-bold text-transparent">
                ${game.price.toFixed(2)}
              </p>
              {game.description && (
                <p className="mt-2 line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
                  {game.description}
                </p>
              )}
              <div className="mt-auto pt-3">
                {/* เกมที่วางขายเองซื้อเองไม่ได้ จึงไม่แสดงปุ่ม Add to Cart / ซื้อ */}
                <span className="inline-block rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  เกมของคุณ — ซื้อเองไม่ได้
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default UserGames;
