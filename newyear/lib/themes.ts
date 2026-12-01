export type Theme = {
  id: string;
  name: string;
  emoji: string;
  cardBg: string;
  cardText: string;
  frame: string;
  isLight: boolean;
};

export const THEMES: Theme[] = [
  {
    id: "midnight",
    name: "เที่ยงคืน",
    emoji: "🌌",
    cardBg: "bg-gradient-to-br from-slate-800 via-indigo-950 to-black",
    cardText: "text-slate-100",
    frame: "border-slate-300/40",
    isLight: false,
  },
  {
    id: "gold",
    name: "ทองคำ",
    emoji: "🥂",
    cardBg: "bg-gradient-to-br from-zinc-950 via-yellow-950 to-amber-900",
    cardText: "text-amber-200",
    frame: "border-amber-400/60",
    isLight: false,
  },
  {
    id: "champagne",
    name: "แชมเปญ",
    emoji: "🍾",
    cardBg: "bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-100",
    cardText: "text-amber-900",
    frame: "border-amber-400/70",
    isLight: true,
  },
  {
    id: "emerald",
    name: "มรกต",
    emoji: "💎",
    cardBg: "bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950",
    cardText: "text-emerald-200",
    frame: "border-emerald-300/50",
    isLight: false,
  },
  {
    id: "crimson",
    name: "ชาดทอง",
    emoji: "🧧",
    cardBg: "bg-gradient-to-br from-red-950 via-rose-900 to-zinc-950",
    cardText: "text-amber-200",
    frame: "border-red-300/50",
    isLight: false,
  },
  {
    id: "aurora",
    name: "แสงเหนือ",
    emoji: "❄️",
    cardBg: "bg-gradient-to-br from-cyan-950 via-sky-900 to-emerald-900",
    cardText: "text-cyan-100",
    frame: "border-cyan-200/50",
    isLight: false,
  },
  {
    id: "sakura",
    name: "ซากุระ",
    emoji: "🌸",
    cardBg: "bg-gradient-to-br from-rose-100 via-pink-50 to-white",
    cardText: "text-rose-900",
    frame: "border-rose-300/70",
    isLight: true,
  },
  {
    id: "mono",
    name: "มินิมอล",
    emoji: "🤍",
    cardBg: "bg-gradient-to-br from-white via-zinc-50 to-zinc-200",
    cardText: "text-zinc-900",
    frame: "border-zinc-900/70",
    isLight: true,
  },
];

export const DEFAULT_THEME_ID = THEMES[0].id;
export const MAX_MESSAGE_LENGTH = 300;

export function isThemeId(value: unknown): value is string {
  return (
    typeof value === "string" && THEMES.some((theme) => theme.id === value)
  );
}
