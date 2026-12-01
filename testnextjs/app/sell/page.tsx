"use client";

import { useState } from "react";
import { formatMoney } from "../lib/wallet";
import { listGame, removeGame, useUserGames } from "../lib/games";

type SellForm = {
  name: string;
  price: string;
  description: string;
};

// ย่อรูปก่อนบันทึก เพราะ localStorage มีขีดจำกัด ~5MB ต่อเว็บ
async function resizeImage(file: File): Promise<string> {
  const MAX_WIDTH = 800;
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = objectUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("load failed"));
    });
    const scale = Math.min(1, MAX_WIDTH / img.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no canvas context");
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function SellPage() {
  const games = useUserGames();
  const [form, setForm] = useState<SellForm>({
    name: "",
    price: "",
    description: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  // data URL ของรูปที่เลือก ("" = ยังไม่ได้เลือก)
  const [image, setImage] = useState("");

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setError(null);
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("กรุณาเลือกไฟล์รูปภาพ");
      return;
    }
    try {
      setImage(await resizeImage(file));
    } catch {
      setError("อ่านไฟล์รูปไม่สำเร็จ กรุณาลองไฟล์อื่น");
    }
  };

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    const name = form.name.trim();
    const price = Number(form.price);
    if (!name) {
      setError("กรุณากรอกชื่อเกม");
      return;
    }
    if (form.price.trim() === "" || !Number.isFinite(price) || price <= 0) {
      setError("กรุณากรอกราคาเป็นตัวเลขมากกว่า 0");
      return;
    }

    listGame({
      name,
      price: Math.round(price * 100) / 100,
      description: form.description.trim(),
      image,
    });
    setForm({ name: "", price: "", description: "" });
    setImage("");
    setMessage(`ตั้งขาย "${name}" แล้ว`);
  };

  return (
    <main className="flex flex-1 items-start justify-center gap-6 bg-gray-50 dark:bg-gray-950 px-6 py-12">
      <div className="w-full max-w-xl space-y-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white dark:bg-gray-900 p-8 shadow-xl shadow-gray-200/60 dark:shadow-gray-900/40 sm:p-10"
        >
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">ขายเกม</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            ตั้งเกมของคุณให้ปรากฏในหน้า Products
          </p>

          <div className="mt-6">
            <label
              htmlFor="name"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              ชื่อเกม
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="เช่น valorant id 04"
              className="mt-2 w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="price"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              ราคา ($)
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="1"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="เช่น 1500"
              className="mt-2 w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="description"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              คำอธิบาย (ไม่บังคับ)
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="บอกผู้ซื้อว่าเกมนี้ดีอย่างไร"
              className="mt-2 w-full resize-none rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="mt-4">
            <label htmlFor="image" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              รูปเกม (ไม่บังคับ)
            </label>
            <input
              id="image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="mt-2 w-full text-sm text-gray-500 dark:text-gray-400 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 dark:bg-blue-500/10 file:px-3 file:py-1.5 file:font-semibold file:text-blue-600"
            />
            {image ? (
              <div className="mt-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt="ตัวอย่างรูปเกม"
                  className="h-20 w-32 rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImage("")}
                  className="text-sm text-gray-400 transition hover:text-red-500"
                >
                  ลบรูป
                </button>
              </div>
            ) : (
              <p className="mt-2 text-xs text-gray-400">
                ไม่เลือกรูปจะใช้รูป default
              </p>
            )}
          </div>

          {error && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
          {message && (
            <p className="mt-4 text-sm font-medium text-emerald-600 dark:text-emerald-400">{message}</p>
          )}

          <button
            type="submit"
            className="mt-6 w-full rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 py-2.5 font-semibold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600"
          >
            ตั้งขายเกม
          </button>
        </form>

        <div className="rounded-2xl bg-white dark:bg-gray-900 p-8 shadow-xl shadow-gray-200/60 dark:shadow-gray-900/40 sm:p-10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">เกมที่คุณตั้งขาย</h2>
          {games.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">ยังไม่มีเกมที่ตั้งขาย</p>
          ) : (
            <ul className="mt-3 divide-y divide-gray-100 dark:divide-gray-800">
              {games.map((game) => (
                <li
                  key={game.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900 dark:text-gray-100">{game.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{formatMoney(game.price)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeGame(game.id)}
                    className="shrink-0 text-sm text-gray-400 transition hover:text-red-500"
                  >
                    ถอนออกจากการขาย
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
