import { isTokenExpired, tryRefresh } from "@/lib/cookie/cookie";
import { NextRequest, NextResponse } from "next/server";

const PUBLIC_ROUTES = ["/login", "/register", "/chats"];

export async function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;

    if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
        return NextResponse.next();
    }

    const accessToken = req.cookies.get("access_token")?.value;

    // Нет токена вообще — сразу на логин
    if (!accessToken) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    // Проверяем срок жизни
    const isExpired = isTokenExpired(accessToken);

    if (!isExpired) {
        return NextResponse.next();
    }

    // Токен истёк — пробуем рефреш
    return await tryRefresh(req);
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};