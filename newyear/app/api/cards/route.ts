import { connection } from "next/server";
import { insertCard, listCards } from "@/lib/db";
import {
  DEFAULT_THEME_ID,
  MAX_MESSAGE_LENGTH,
  isThemeId,
} from "@/lib/themes";

export async function GET() {
  // ให้ route นี้ทำงานตอน request (ไม่ถูก prerender ตอน build)
  await connection();
  return Response.json({ cards: listCards() });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const { message, themeId } = (body ?? {}) as {
    message?: unknown;
    themeId?: unknown;
  };

  const text = typeof message === "string" ? message.trim() : "";
  if (!text) {
    return Response.json({ error: "กรุณาพิมพ์ข้อความอวยพร" }, { status: 400 });
  }
  if (text.length > MAX_MESSAGE_LENGTH) {
    return Response.json(
      { error: `ข้อความยาวเกิน ${MAX_MESSAGE_LENGTH} ตัวอักษร` },
      { status: 400 },
    );
  }

  const card = insertCard({
    message: text,
    themeId: isThemeId(themeId) ? themeId : DEFAULT_THEME_ID,
  });

  return Response.json({ card }, { status: 201 });
}
