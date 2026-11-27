import { NextResponse, type NextRequest } from "next/server";

const TOKEN_COOKIE = "oryn_admin";

/**
 * Без cookie сессии - сразу на вход. Подпись и срок токена проверяет бэкенд при каждом запросе
 * (просроченная сессия тоже уводит на /login).
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/login") return NextResponse.next();
  if (!req.cookies.get(TOKEN_COOKIE)?.value) {
    const url = new URL("/login", req.url);
    if (pathname !== "/") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|vendor|favicon.ico|robots.txt|.*\\.[a-z0-9]+$).*)"],
};
