"use client";

import { useSyncExternalStore, useEffect, useMemo, useState } from "react";
import { DEFAULT_THEME_ID, MAX_MESSAGE_LENGTH, THEMES } from "@/lib/themes";
import type { Card } from "@/lib/types";

const SAMPLE_MESSAGES = [
  "สวัสดีปีใหม่! ขอให้ปีนี้เต็มไปด้วยสุขภาพดี ความสุข และความสำเร็จตามที่หวัง 🎉",
  "ขอส่งความอุ่นใจและความสบายใจมาพร้อมปีใหม่ ขอให้ทุกวันของปีนี้ดีกว่าปีก่อน 🌟",
  "เริ่มต้นปีด้วยรอยยิ้ม ขอให้ทุกความฝันเป็นจริง และทุกเส้นทางเต็มไปด้วยโอกาส ✨",
  "ขอบคุณสำหรับทุกเรื่องราวที่ดีในปีที่ผ่านมา ขอให้ปีใหม่นี้เป็นปีที่สดใสของคุณ 🥂",
];

const NEXT_YEAR = new Date().getFullYear() + 1;
const SECOND_MS = 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// เวลาปัจจุบัน (ปัดเป็นวินาที) เป็น external store เพื่อให้นาฬิกาเดินโดยไม่ต้อง setState ใน effect
function subscribeToSecond(onTick: () => void) {
  const timer = setInterval(onTick, SECOND_MS);
  return () => clearInterval(timer);
}

function getNowSeconds(): number | null {
  return Math.floor(Date.now() / SECOND_MS) * SECOND_MS;
}

function getServerNowSeconds(): number | null {
  // ตอน prerender ยังไม่รู้เวลา ให้แสดงสถานะกำลังโหลดก่อน
  return null;
}

export default function Home() {
  const [message, setMessage] = useState("");
  const [themeId, setThemeId] = useState(DEFAULT_THEME_ID);
  const [cards, setCards] = useState<Card[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const nowTs = useSyncExternalStore(
    subscribeToSecond,
    getNowSeconds,
    getServerNowSeconds,
  );

  // โหลดการ์ดจากฐานข้อมูล (SQLite) ผ่าน API
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const res = await fetch("/api/cards", { cache: "no-store" });
        if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
        const data = (await res.json()) as { cards: Card[] };
        if (alive) setCards(data.cards);
      } catch {
        if (alive) setError("โหลดการ์ดจากฐานข้อมูลไม่สำเร็จ");
      } finally {
        if (alive) setLoadingCards(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const todayStr = useMemo(
    () => (nowTs === null ? "" : new Date(nowTs).toDateString()),
    [nowTs],
  );

  // เป้าหมายคือ 1 ม.ค. 00:00 ของปีใหม่ (ถ้าอยู่ในช่วง 24 ชม. แรกของปี ให้ยึดปีนั้น)
  const targetTs = useMemo(() => {
    if (nowTs === null) return null;
    const now = new Date(nowTs);
    const currentYearTarget = new Date(
      now.getFullYear(),
      0,
      1,
      0,
      0,
      0,
    ).getTime();

    return nowTs < currentYearTarget + DAY_MS
      ? currentYearTarget
      : new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0).getTime();
  }, [nowTs]);

  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];

  const stats = useMemo(
    () => ({
      total: cards.length,
      today: todayStr
        ? cards.filter((c) => new Date(c.createdAt).toDateString() === todayStr)
            .length
        : 0,
      themes: new Set(cards.map((c) => c.themeId)).size,
    }),
    [cards, todayStr],
  );

  const countdown = useMemo(() => {
    if (nowTs === null || targetTs === null) return null;
    const diff = Math.max(0, targetTs - nowTs);
    const arrived = targetTs - nowTs <= 0;
    const s = Math.floor(diff / 1000);
    return {
      arrived,
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
    };
  }, [nowTs, targetTs]);

  async function handleSave() {
    if (saving) return;

    const text = message.trim() || SAMPLE_MESSAGES[0];
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, themeId }),
      });
      const data = (await res.json().catch(() => null)) as
        | { card?: Card; error?: string }
        | null;

      if (!res.ok || !data?.card) {
        throw new Error(data?.error ?? "บันทึกการ์ดไม่สำเร็จ");
      }

      setCards((prev) => [data.card as Card, ...prev]);
      setSaved(true);
      setTimeout(() => setSaved(false), 1600);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "บันทึกการ์ดไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const previous = cards;
    setCards((prev) => prev.filter((c) => c.id !== id));
    setError("");

    try {
      const res = await fetch(`/api/cards/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
    } catch {
      setCards(previous);
      setError("ลบการ์ดไม่สำเร็จ ลองอีกครั้ง");
    }
  }

  const targetYear = targetTs ? new Date(targetTs).getFullYear() : NEXT_YEAR;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#08080b] font-sans text-zinc-100 selection:bg-amber-400/30">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-48 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-amber-500/10 blur-[130px]" />
        <div className="absolute -right-40 top-1/3 h-[420px] w-[520px] rounded-full bg-rose-600/10 blur-[130px]" />
        <div className="absolute -left-40 bottom-0 h-[420px] w-[520px] rounded-full bg-indigo-600/10 blur-[130px]" />
        <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#08080b]/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-amber-500 to-rose-600 text-lg shadow-lg shadow-amber-500/25">
                🎊
              </span>
              <div className="leading-none">
                <p className="text-sm font-bold tracking-tight text-zinc-50">
                  New Year
                </p>
                <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.32em] text-zinc-500">
                  Card Studio
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11px] text-zinc-400 sm:inline-flex">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300/70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-300" />
                </span>
                กำลังนับถอยหลัง
              </span>
              <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-amber-200">
                {targetYear}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8">
          {/* Hero + countdown */}
          <section className="grid items-end gap-10 pt-14 pb-12 lg:grid-cols-[1fr_420px] lg:pt-20">
            <div>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.28em] text-amber-200/70">
                Season of Light
              </p>
              <h1 className="text-[2.4rem] font-black leading-[1.06] tracking-tight text-zinc-50 sm:text-5xl lg:text-[3.6rem]">
                เขียนการ์ดอวยพร
                <br />
                <span className="bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 bg-clip-text text-transparent">
                  ต้อนรับปีใหม่
                </span>
              </h1>
              <p className="mt-6 max-w-sm text-sm leading-relaxed text-zinc-400">
                เลือกธีม เขียนคำอวยพร แล้วเก็บไว้เป็นความทรงจำ
                หรือส่งต่อให้คนที่คุณคิดถึงในวันขึ้นปีใหม่
              </p>

              <div className="mt-8 flex divide-x divide-white/[0.07] rounded-2xl border border-white/[0.07] bg-white/[0.02]">
                {[
                  { label: "การ์ดทั้งหมด", value: stats.total },
                  { label: "เขียนวันนี้", value: stats.today },
                  { label: "ธีมที่ใช้", value: stats.themes },
                ].map((s) => (
                  <div key={s.label} className="flex-1 px-4 py-3.5 text-center">
                    <p className="text-xl font-bold tabular-nums text-zinc-100">
                      {s.value}
                    </p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-wider text-zinc-500">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.015] p-6 shadow-[0_24px_70px_-30px_rgba(0,0,0,0.95)] backdrop-blur-xl">
              <div className="pointer-events-none absolute -right-20 -top-20 h-44 w-44 rounded-full bg-amber-400/15 blur-3xl" />

              <div className="relative mb-5 flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-zinc-500">
                  Countdown · 1 Jan {targetYear}
                </p>
                <span className="text-sm opacity-70">✨</span>
              </div>

              {countdown === null ? (
                <p className="py-6 text-center text-xs text-zinc-500">
                  กำลังโหลดเวลา...
                </p>
              ) : countdown.arrived ? (
                <div className="py-4 text-center">
                  <p className="text-4xl">🎉</p>
                  <p className="mt-3 text-lg font-bold text-amber-200">
                    สวัสดีปีใหม่ {targetYear}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    ขอให้เป็นปีที่ดีที่สุดของคุณ
                  </p>
                </div>
              ) : (
                <div className="relative flex items-center justify-between gap-1.5">
                  {[
                    { v: countdown.days, l: "วัน" },
                    { v: countdown.hours, l: "ชม." },
                    { v: countdown.minutes, l: "นาที" },
                    { v: countdown.seconds, l: "วินาที" },
                  ].map((u, i) => (
                    <div key={u.l} className="flex flex-1 items-center gap-1.5">
                      <div className="flex-1 rounded-2xl border border-white/[0.08] bg-black/45 px-1 py-3 text-center shadow-inner">
                        <p className="text-2xl font-bold tabular-nums text-amber-200 sm:text-3xl">
                          {String(u.v).padStart(2, "0")}
                        </p>
                        <p className="mt-1 text-[9px] uppercase tracking-[0.15em] text-zinc-500">
                          {u.l}
                        </p>
                      </div>
                      {i < 3 && (
                        <span className="text-sm font-bold text-white/20">:</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Workspace */}
          <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
            {/* Composer */}
            <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025] backdrop-blur-xl">
              {/* Message */}
              <div className="border-b border-white/[0.06] p-6 sm:p-7">
                <div className="mb-3 flex items-baseline justify-between">
                  <label
                    htmlFor="message"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400"
                  >
                    ข้อความอวยพร
                  </label>
                  <span className="text-[11px] tabular-nums text-zinc-600">
                    {message.length} / {MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault();
                      handleSave();
                    }
                  }}
                  maxLength={MAX_MESSAGE_LENGTH}
                  rows={5}
                  placeholder="พิมพ์คำอวยพรของคุณ..."
                  className="w-full resize-none rounded-2xl border border-white/[0.08] bg-black/35 px-4 py-3.5 text-sm leading-relaxed text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-amber-300/40 focus:bg-black/50 focus:ring-2 focus:ring-amber-300/15"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {SAMPLE_MESSAGES.map((m, i) => (
                    <button
                      key={i}
                      onClick={() => setMessage(m)}
                      className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] text-zinc-400 transition hover:border-amber-300/30 hover:bg-amber-300/10 hover:text-amber-200"
                    >
                      ตัวอย่าง {i + 1}
                    </button>
                  ))}
                  {message.trim().length > 0 && (
                    <button
                      onClick={() => setMessage("")}
                      className="rounded-full px-3 py-1.5 text-[11px] text-zinc-600 transition hover:text-rose-300"
                    >
                      ล้างข้อความ
                    </button>
                  )}
                </div>
              </div>

              {/* Themes */}
              <div className="border-b border-white/[0.06] p-6 sm:p-7">
                <div className="mb-4 flex items-baseline justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
                    เลือกธีม
                  </p>
                  <p className="text-[11px] text-zinc-600">
                    {theme.emoji} {theme.name}
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {THEMES.map((t) => {
                    const active = t.id === themeId;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setThemeId(t.id)}
                        aria-pressed={active}
                        className={`group relative rounded-xl border p-1.5 transition ${
                          active
                            ? "border-amber-300/60 bg-amber-300/[0.08] shadow-[0_0_0_1px_rgba(252,211,77,0.25)]"
                            : "border-white/[0.08] bg-white/[0.02] hover:border-white/20"
                        }`}
                      >
                        <span
                          className={`block h-11 w-full rounded-lg border ${t.cardBg} ${t.frame}`}
                        />
                        <span
                          className={`mt-1.5 block truncate px-0.5 text-[10px] transition ${
                            active ? "text-amber-200" : "text-zinc-500 group-hover:text-zinc-300"
                          }`}
                        >
                          {t.name}
                        </span>
                        {active && (
                          <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-300 text-[9px] font-bold text-black">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Save */}
              <div className="p-6 sm:p-7">
                {error && (
                  <p className="mb-3 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-[11px] text-rose-200">
                    ⚠ {error}
                  </p>
                )}

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className={`w-full rounded-2xl py-3.5 text-sm font-bold tracking-wide shadow-lg transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 ${
                    saved
                      ? "bg-emerald-400 text-emerald-950 shadow-emerald-500/25"
                      : "bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-amber-950 shadow-amber-500/25 hover:shadow-xl hover:shadow-amber-500/30 hover:brightness-105"
                  }`}
                >
                  {saving
                    ? "กำลังบันทึก..."
                    : saved
                      ? "✓ บันทึกการ์ดแล้ว"
                      : "💌 บันทึกการ์ด"}
                </button>
                <p className="mt-3 text-center text-[10px] text-zinc-600">
                  กด ⌘ / Ctrl + Enter เพื่อบันทึกอย่างเร็ว
                </p>
              </div>
            </div>

            {/* Preview */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
                  พรีวิว
                </p>
                <span className="text-[10px] uppercase tracking-widest text-zinc-600">
                  {theme.name}
                </span>
              </div>

              <div
                className={`relative flex aspect-[4/5] w-full flex-col overflow-hidden rounded-3xl border-2 p-7 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] transition-all duration-300 ${theme.cardBg} ${theme.frame}`}
              >
                {/* ornaments */}
                <div
                  className={`pointer-events-none absolute inset-2.5 rounded-[18px] border ${
                    theme.isLight ? "border-black/10" : "border-white/15"
                  }`}
                />
                <div
                  className={`pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full blur-2xl ${
                    theme.isLight ? "bg-black/[0.06]" : "bg-white/10"
                  }`}
                />
                <div
                  className={`pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full blur-2xl ${
                    theme.isLight ? "bg-white/40" : "bg-black/30"
                  }`}
                />

                <div className="relative flex items-start justify-between">
                  <span className="text-2xl drop-shadow">{theme.emoji}</span>
                  <span
                    className={`text-[9px] font-medium uppercase tracking-[0.3em] ${theme.cardText} opacity-50`}
                  >
                    ✦ ✧ ✦
                  </span>
                </div>

                <div className="relative mt-auto mb-auto flex flex-col items-center text-center">
                  <p
                    className={`text-[10px] font-semibold uppercase tracking-[0.4em] ${theme.cardText} opacity-60`}
                  >
                    Happy New Year
                  </p>
                  <p
                    className={`mt-1 font-serif text-5xl font-black tracking-tight ${theme.cardText} opacity-95`}
                  >
                    {targetYear}
                  </p>
                  <div
                    className={`mt-5 mb-4 h-px w-14 ${theme.isLight ? "bg-black/20" : "bg-white/25"}`}
                  />
                  <p
                    className={`line-clamp-[8] max-w-[30ch] whitespace-pre-wrap text-[13px] leading-relaxed ${theme.cardText} opacity-85`}
                  >
                    {message.trim() || "พิมพ์ข้อความเพื่อดูพรีวิว..."}
                  </p>
                </div>

                <div className="relative flex items-end justify-between">
                  <span
                    className={`text-[9px] uppercase tracking-[0.22em] ${theme.cardText} opacity-45`}
                  >
                    ✦ ✧ ✦
                  </span>
                  <span
                    className={`text-[9px] uppercase tracking-[0.22em] ${theme.cardText} opacity-45`}
                  >
                    with love
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Gallery */}
          <section className="mt-16">
            <div className="mb-5 flex items-baseline gap-3 px-1">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-300">
                การ์ดที่บันทึกไว้
              </h2>
              <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] tabular-nums text-zinc-500">
                {cards.length}
              </span>
            </div>

            {loadingCards ? (
              <div className="rounded-3xl border border-white/10 bg-white/[0.015] px-6 py-16 text-center">
                <p className="animate-pulse text-sm text-zinc-500">
                  กำลังโหลดการ์ดจากฐานข้อมูล...
                </p>
              </div>
            ) : cards.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-16 text-center">
                <p className="text-3xl opacity-40">💌</p>
                <p className="mt-3 text-sm text-zinc-500">
                  ยังไม่มีการ์ด — เขียนการ์ดแรกของคุณเลย
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {cards.map((c) => {
                  const t =
                    THEMES.find((th) => th.id === c.themeId) ?? THEMES[0];
                  return (
                    <article
                      key={c.id}
                      className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 p-5 transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/60 ${t.cardBg} ${t.frame}`}
                    >
                      <div
                        className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl ${
                          t.isLight ? "bg-white/50" : "bg-white/10"
                        }`}
                      />
                      <div className="relative mb-3 flex items-center justify-between">
                        <span
                          className={`text-[9px] font-semibold uppercase tracking-[0.28em] ${t.cardText} opacity-55`}
                        >
                          Happy New Year
                        </span>
                        <span className="text-base">{t.emoji}</span>
                      </div>
                      <p
                        className={`line-clamp-5 flex-1 text-[13px] leading-relaxed ${t.cardText} opacity-90`}
                      >
                        {c.message}
                      </p>
                      <div
                        className={`mt-5 flex items-center justify-between pt-3 ${t.isLight ? "border-t border-black/10" : "border-t border-white/10"}`}
                      >
                        <span
                          className={`text-[10px] tabular-nums ${t.cardText} opacity-50`}
                        >
                          {new Date(c.createdAt).toLocaleDateString("th-TH", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className={`rounded-md px-2 py-1 text-[10px] opacity-0 transition focus:opacity-100 group-hover:opacity-100 ${
                            t.isLight
                              ? "text-black/60 hover:bg-black/10"
                              : "text-white/70 hover:bg-white/15"
                          }`}
                          title="ลบการ์ด"
                        >
                          ลบ
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </main>

        <footer className="border-t border-white/[0.05] py-8 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-600">
            ✦ Made for a brighter new year ✦
          </p>
        </footer>
      </div>
    </div>
  );
}
