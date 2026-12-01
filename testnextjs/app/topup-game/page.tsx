"use client";

import { useState } from "react";
import Link from "next/link";
import { useWallet, formatMoney, spend } from "../lib/wallet";
import { getPoints, recordTopUp, useGameTopUps } from "../lib/topups";

// แพ็กเกจแต้มที่เลือกได้ (แต้ม / ราคา $)
const PACKAGES = [
  { points: 100, cost: 10 },
  { points: 550, cost: 50 },
  { points: 1100, cost: 100 },
  { points: 2400, cost: 200 },
];

function TopUpGamePage() {
  const wallet = useWallet();
  const topUps = useGameTopUps();
  const [selectedGame, setSelectedGame] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // เติมได้เฉพาะเกมที่ซื้อไว้แล้ว
  const ownedGames = [
    ...new Set(
      wallet.transactions
        .filter((tx) => tx.kind === "purchase")
        .map((tx) => tx.label),
    ),
  ].reverse();
  // ถ้าเกมที่เลือกไว้หายไป (เช่น ยังโหลดข้อมูลไม่ครบ) ให้เลือกเกมแรกแทน
  const game = ownedGames.includes(selectedGame) ? selectedGame : ownedGames[0] ?? "";

  const handleTopUp = (points: number, cost: number) => {
    setError(null);
    setMessage(null);
    if (!game) return;
    if (!spend(cost, `เติมแต้ม ${game}`)) {
      setError("ยอดเงินไม่พอ กรุณาเติมเงินก่อน");
      return;
    }
    recordTopUp({ gameName: game, points, cost });
    setMessage(`เติม ${points} แต้มใน ${game} สำเร็จ`);
  };

  return (
    <main className="flex flex-1 items-start justify-center bg-gray-50 dark:bg-gray-950 px-6 py-12">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-gray-900 p-8 shadow-xl shadow-gray-200/60 dark:shadow-gray-900/40 sm:p-10">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">เติมเกม</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          ซื้อแต้มในเกมที่คุณซื้อไว้ โดยหักเงินจาก wallet
        </p>

        {ownedGames.length === 0 ? (
          <div className="mt-8 text-center">
            <p className="text-gray-500 dark:text-gray-400">คุณยังไม่มีเกมที่ซื้อไว้ ต้องซื้อเกมก่อนจึงจะเติมแต้มได้</p>
            <Link
              href="/Products"
              className="mt-4 inline-block rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2 font-semibold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600"
            >
              ไปซื้อเกม
            </Link>
          </div>
        ) : (
          <>
            <label htmlFor="game" className="mt-6 block text-sm font-medium text-gray-700 dark:text-gray-300">
              เลือกเกม
            </label>
            <select
              id="game"
              value={game}
              onChange={(event) => {
                setSelectedGame(event.target.value);
                setMessage(null);
                setError(null);
              }}
              className="mt-2 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              {ownedGames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <div className="mt-6 flex items-center justify-between rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 p-6 text-white">
              <div>
                <p className="text-sm opacity-80">แต้มใน {game}</p>
                <p className="mt-1 text-3xl font-bold tabular-nums">{getPoints(game)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-80">ยอดเงินใน wallet</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">{formatMoney(wallet.balance)}</p>
              </div>
            </div>

            <h2 className="mt-8 text-lg font-semibold text-gray-900 dark:text-gray-100">เลือกแพ็กเกจแต้ม</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {PACKAGES.map((pkg) => (
                <button
                  key={pkg.points}
                  type="button"
                  onClick={() => handleTopUp(pkg.points, pkg.cost)}
                  className="rounded-lg border border-gray-200 dark:border-gray-800 py-4 text-center transition hover:border-blue-300 dark:hover:border-blue-500/60 hover:bg-blue-50/50 dark:hover:bg-blue-500/10 active:scale-95"
                >
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100 tabular-nums">{pkg.points} แต้ม</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{formatMoney(pkg.cost)}</p>
                </button>
              ))}
            </div>

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400">
                {error} —{" "}
                <Link href="/topup" className="underline">
                  เติมเงิน
                </Link>
              </p>
            )}
            {message && (
              <p className="mt-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                {message}
              </p>
            )}

            <h2 className="mt-8 text-lg font-semibold text-gray-900 dark:text-gray-100">ประวัติการเติมเกม</h2>
            {topUps.length === 0 ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">ยังไม่มีรายการ</p>
            ) : (
              <ul className="mt-3 divide-y divide-gray-100 dark:divide-gray-800">
                {topUps.map((topUp) => (
                  <li key={topUp.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {topUp.gameName} · {topUp.points} แต้ม
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(topUp.at).toLocaleString("th-TH")}
                      </p>
                    </div>
                    <span className="font-semibold text-red-500 dark:text-red-400 tabular-nums">
                      -{formatMoney(topUp.cost)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default TopUpGamePage;
