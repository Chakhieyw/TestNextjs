"use client";

import { useState } from "react";
import Link from "next/link";
import { formatMoney, purchase, useWallet } from "../lib/wallet";

type BuyButtonProps = {
  product: { id: number; name: string; price: number };
};

function BuyButton({ product }: BuyButtonProps) {
  const wallet = useWallet();
  const [message, setMessage] = useState<string | null>(null);

  const owned = wallet.transactions.some(
    (tx) => tx.kind === "purchase" && tx.productId === product.id,
  );
  const canAfford = wallet.balance >= product.price;

  const handleBuy = () => {
    if (purchase(product)) {
      setMessage(`ซื้อ ${product.name} สำเร็จ`);
    }
  };

  if (owned) {
    return (
      <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
          aria-hidden="true"
        >
          <path d="m4.5 12.75 6 6 9-13.5" />
        </svg>
        ซื้อแล้ว
      </p>
    );
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={handleBuy}
        disabled={!canAfford}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-3 py-1.5 text-sm font-semibold text-white shadow-sm shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600 disabled:cursor-not-allowed disabled:from-gray-300 disabled:to-gray-300 disabled:shadow-none"
      >
        ซื้อ · {formatMoney(product.price)}
      </button>
      {message && (
        <p className="mt-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">{message}</p>
      )}
      {!canAfford && (
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          ยอดเงินไม่พอ —{" "}
          <Link href="/topup" className="font-semibold text-blue-500 hover:underline">
            เติมเงิน
          </Link>
        </p>
      )}
    </div>
  );
}

export default BuyButton;
