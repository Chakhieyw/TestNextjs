"use client";
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex flex-col items-center">
      <p className="text-6xl font-bold tabular-nums text-gray-900 dark:text-gray-100">{count}</p>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">You clicked {count} times</p>
      <button
        onClick={() => setCount(count + 1)}
        className="mt-8 w-full rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 py-2.5 font-semibold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600"
      >
        Click me
      </button>
    </div>
  );
}

export default Counter;
