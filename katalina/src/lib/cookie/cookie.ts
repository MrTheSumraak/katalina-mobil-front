import { NextRequest, NextResponse } from "next/server";

const BASE_URL = process.env.BACKEND_URL ?? "http://localhost:8081"

export const isTokenExpired = (token: string): boolean => {
    try {
        const payload = JSON.parse(
            Buffer.from(token.split(".")[1], "base64url").toString(),
        );
        // Небольшой буфер 10с, чтобы не отправлять заведомо протухший токен
        return Date.now() / 1000 > payload.exp - 10;
    } catch {
        return true;
    }
}

export const tryRefresh = async (req: NextRequest): Promise<NextResponse> => {

    try {
        const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
            method: "POST",
            // Пробрасываем куки запроса на бэк (там лежит refresh_token)
            headers: {
                cookie: req.headers.get("cookie") ?? "",
            },
        });

        if (!refreshRes.ok) {
            return NextResponse.redirect(new URL("/login", req.url));
        }

        // Пропускаем запрос дальше, но форвардим Set-Cookie от бэка
        const response = NextResponse.next();

        refreshRes.headers.getSetCookie().forEach((cookie) => {
            response.headers.append("Set-Cookie", cookie);
        });

        return response;
    } catch {
        // Бэк недоступен — редиректим на логин
        return NextResponse.redirect(new URL("/login", req.url));
    }
}