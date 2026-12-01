"use client";

import { useState } from "react";
import { addToCart, useCart } from "../lib/cart";
import { useWallet } from "../lib/wallet";

type AddToCartButtonProps = {
  product: { id: number; name: string; price: number };
};

function AddToCartButton({ product }: AddToCartButtonProps) {
  const wallet = useWallet();
  const cart = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const owned = wallet.transactions.some(
    (tx) => tx.kind === "purchase" && tx.productId === product.id,
  );
  const inCart = cart.find((item) => item.productId === product.id)?.qty ?? 0;

  const handleClick = () => {
    addToCart(product);
    setJustAdded(true);
  };

  if (owned) return null;

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-3 py-1.5 text-sm font-semibold text-white shadow-sm shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600 active:scale-95"
      >
        <CartIcon />
        Add to Cart
      </button>
      {justAdded && (
        <p className="mt-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
          ในตะกร้าแล้ว {inCart > 1 && `(${inCart} ชิ้น)`}
        </p>
      )}
    </div>
  );
}

function CartIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
      />
    </svg>
  );
}

export default AddToCartButton;
