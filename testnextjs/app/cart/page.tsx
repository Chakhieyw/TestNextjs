"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  clearCart,
  removeFromCart,
  setCartQty,
  useCart,
  type CartItem,
} from "../lib/cart";
import { formatMoney, purchase, useWallet } from "../lib/wallet";

function CartPage() {
  const cart = useCart();
  const wallet = useWallet();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ownedIds = new Set(
    wallet.transactions
      .filter((tx) => tx.kind === "purchase")
      .map((tx) => tx.productId),
  );
  // สินค้าที่ซื้อไปแล้วยังอยู่ในตะกร้าไม่ต้องชำระเงินอีก
  const payableItems = cart.filter((item) => !ownedIds.has(item.productId));
  const total = payableItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );

  const handleCheckout = () => {
    setError(null);
    if (total === 0) return;
    if (wallet.balance < total) {
      setError("ยอดเงินไม่พอ กรุณาเติมเงินก่อนชำระเงิน");
      return;
    }
    payableItems.forEach((item) =>
      purchase({ id: item.productId, name: item.name, price: item.price }),
    );
    clearCart();
    setMessage("ชำระเงินสำเร็จ");
  };

  return (
    <main className="flex flex-1 items-start justify-center bg-gray-50 px-6 py-12">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-xl shadow-gray-200/60 sm:p-10">
        <h1 className="text-2xl font-bold text-gray-900">ตะกร้าสินค้า</h1>

        {message && (
          <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error} —{" "}
            <Link href="/topup" className="underline">
              เติมเงิน
            </Link>
          </p>
        )}

        {cart.length === 0 ? (
          <div className="mt-8 text-center">
            <p className="text-gray-500">ตะกร้ายังว่างเปล่า</p>
            <Link
              href="/Products"
              className="mt-4 inline-block rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2 font-semibold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600"
            >
              ไปเลือกซื้อสินค้า
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-6 divide-y divide-gray-100">
              {cart.map((item) => (
                <CartRow key={item.productId} item={item} owned={ownedIds.has(item.productId)} />
              ))}
            </ul>

            <div className="mt-6 flex flex-col gap-1 border-t border-gray-200 pt-4 text-right">
              <p className="text-sm text-gray-500">
                ยอดเงินคงเหลือ {formatMoney(wallet.balance)}
              </p>
              <p className="text-xl font-bold text-gray-900">
                รวม {formatMoney(total)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              disabled={total === 0}
              className="mt-4 w-full rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 py-2.5 font-semibold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600 disabled:cursor-not-allowed disabled:from-gray-300 disabled:to-gray-300 disabled:shadow-none"
            >
              ชำระเงิน
            </button>
          </>
        )}
      </div>
    </main>
  );
}

type CartRowProps = {
  item: CartItem;
  owned: boolean;
};

function CartRow({ item, owned }: CartRowProps) {
  return (
    <li className="flex items-center gap-4 py-4">
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
        <Image src="/valorant.jpg" alt="" width={96} height={96} className="h-full w-full object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-gray-900">{item.name}</p>
        <p className="text-sm text-gray-500">{formatMoney(item.price)}</p>
      </div>
      {owned ? (
        <span className="text-sm font-semibold text-emerald-600">ซื้อแล้ว</span>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCartQty(item.productId, item.qty - 1)}
            aria-label="ลดจำนวน"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition hover:border-blue-300 hover:bg-blue-50/50"
          >
            −
          </button>
          <span className="w-8 text-center font-semibold tabular-nums text-gray-900">
            {item.qty}
          </span>
          <button
            type="button"
            onClick={() => setCartQty(item.productId, item.qty + 1)}
            aria-label="เพิ่มจำนวน"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition hover:border-blue-300 hover:bg-blue-50/50"
          >
            +
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => removeFromCart(item.productId)}
        aria-label="ลบออกจากตะกร้า"
        className="text-sm text-gray-400 transition hover:text-red-500"
      >
        ลบ
      </button>
    </li>
  );
}

export default CartPage;
