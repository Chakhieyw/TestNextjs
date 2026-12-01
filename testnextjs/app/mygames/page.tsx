"use client";

import GameImage from "../components/GameImage";
import Link from "next/link";
import { useUserGames } from "../lib/games";
import { useWallet } from "../lib/wallet";

function MyGamesPage() {
  const wallet = useWallet();
  const userGames = useUserGames();
  // เกมที่ผู้ใช้ตั้งขายเองจะมีรูปของตัวเอง หาจากชื่อให้ใช้ในการ์ด
  const imageByName = new Map(userGames.map((game) => [game.name, game.image]));
  // เอาเฉพาะชื่อสินค้าที่ซื้อแล้ว ตัดชื่อที่ซ้ำกันออก
  const ownedNames = [
    ...new Set(
      wallet.transactions
        .filter((tx) => tx.kind === "purchase")
        .map((tx) => tx.label),
    ),
  ].reverse();

  return (
    <main className="flex-1 bg-gray-50 dark:bg-gray-950 px-6 py-12">
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">เกมที่ซื้อแล้ว</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          เกมทั้งหมดที่คุณซื้อไปแล้ว ({ownedNames.length} เกม)
        </p>

        {ownedNames.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white dark:bg-gray-900 p-10 text-center shadow-md shadow-gray-200/60 dark:shadow-gray-900/40">
            <p className="text-gray-500 dark:text-gray-400">ยังไม่มีเกมในคลัง</p>
            <Link
              href="/Products"
              className="mt-4 inline-block rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2 font-semibold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600"
            >
              ไปซื้อเกม
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ownedNames.map((name) => (
              <div
                key={name}
                className="overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-md shadow-gray-200/60 dark:shadow-gray-900/40 transition hover:shadow-lg"
              >
                <GameImage
                  src={imageByName.get(name) ?? ""}
                  alt={name}
                  className="h-40 w-full object-cover"
                />
                <div className="flex items-center justify-between p-6">
                  <h2 className="font-semibold text-gray-900 dark:text-gray-100">{name}</h2>
                  <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    ซื้อแล้ว
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default MyGamesPage;
