"use client";

import { useState } from "react";
import { formatMoney, topUp, useWallet } from "../lib/wallet";

const PRESET_AMOUNTS = [100, 500, 1000, 5000];

function TopUpPage() {
  const wallet = useWallet();
  const [customAmount, setCustomAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [lastTopUp, setLastTopUp] = useState<number | null>(null);

  const handleTopUp = (amount: number) => {
    setError(null);
    topUp(amount);
    setLastTopUp(amount);
    setCustomAmount("");
  };

  const handleCustomSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(customAmount);
    if (customAmount.trim() === "" || !Number.isFinite(amount) || amount <= 0) {
      setError("กรุณากรอกจำนวนเงินเป็นตัวเลขมากกว่า 0");
      return;
    }
    handleTopUp(Math.round(amount * 100) / 100);
  };

  return (
    <main className="flex flex-1 items-start justify-center bg-gray-50 dark:bg-gray-950 px-6 py-12">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-gray-900 p-8 shadow-xl shadow-gray-200/60 dark:shadow-gray-900/40 sm:p-10">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">เติมเงิน</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">ยอดเงินที่ใช้ซื้อสินค้าได้</p>

        <div className="mt-6 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 p-6 text-white">
          <p className="text-sm opacity-80">ยอดเงินปัจจุบัน</p>
          <p className="mt-1 text-3xl font-bold tabular-nums">
            {formatMoney(wallet.balance)}
          </p>
        </div>

        <h2 className="mt-8 text-lg font-semibold text-gray-900 dark:text-gray-100">
          เลือกจำนวนเงิน
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PRESET_AMOUNTS.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => handleTopUp(amount)}
              className="rounded-lg border border-gray-200 dark:border-gray-800 py-3 font-semibold text-gray-900 dark:text-gray-100 transition hover:border-blue-300 dark:hover:border-blue-500/60 hover:bg-blue-50/50 dark:hover:bg-blue-500/10 active:scale-95"
            >
              {formatMoney(amount)}
            </button>
          ))}
        </div>

        <form onSubmit={handleCustomSubmit} className="mt-4">
          <label
            htmlFor="custom-amount"
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            หรือกรอกจำนวนเอง
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="custom-amount"
              type="number"
              min="1"
              step="0.01"
              placeholder="เช่น 250"
              value={customAmount}
              onChange={(event) => setCustomAmount(event.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2 font-semibold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600"
            >
              เติมเงิน
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
          {lastTopUp !== null && (
            <p className="mt-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              เติมเงิน {formatMoney(lastTopUp)} สำเร็จ
            </p>
          )}
        </form>

        <h2 className="mt-8 text-lg font-semibold text-gray-900 dark:text-gray-100">
          ประวัติการทำรายการ
        </h2>
        {wallet.transactions.length === 0 ? (
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">ยังไม่มีรายการ</p>
        ) : (
          <ul className="mt-3 divide-y divide-gray-100 dark:divide-gray-800">
            {wallet.transactions.map((tx) => (
              <li
                key={tx.id}
                className="flex items-center justify-between py-2.5"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">{tx.label}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(tx.at).toLocaleString("th-TH")}
                  </p>
                </div>
                <span
                  className={`font-semibold tabular-nums ${
                    tx.amount > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"
                  }`}
                >
                  {tx.amount > 0 ? "+" : "-"}
                  {formatMoney(Math.abs(tx.amount))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

export default TopUpPage;
