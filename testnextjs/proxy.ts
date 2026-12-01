import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// หน้าที่เข้าได้โดยไม่ต้อง login
const PUBLIC_PATHS = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
  const isLoggedIn = request.cookies.has("session");

  // ยังไม่ login → เด้งไปหน้า login
  if (!isPublic && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // login อยู่แล้วแต่เปิดหน้า login → กลับหน้าแรก
  if (isPublic && isLoggedIn) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // รันเฉพาะหน้าเว็บ — ข้ามไฟล์ static (ไม่งั้น CSS/JS/รูปจะโดนบล็อกไปด้วย)
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
