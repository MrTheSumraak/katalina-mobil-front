import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8081";

export async function GET(req: NextRequest) {
    try {
        const url = new URL(req.url);
        const q = url.searchParams.get("q") ?? "";

        // Проверка параметра q
        if (!q.trim()) {
            return NextResponse.json(
                { error: "missing_query", message: "Укажите параметр q" },
                { status: 400 }
            );
        }

        // Проверка авторизации: пробуем взять cookie или Authorization header
        const cookie = req.headers.get("cookie");
        const auth = req.headers.get("authorization");
        if (!cookie && !auth) {
            return NextResponse.json(
                { error: "unauthorized", message: "Требуется авторизация" },
                { status: 401 }
            );
        }

        // Прокси запрос к реальному бэкенду
        const backendUrl = `${API_URL}/users/search?q=${encodeURIComponent(q)}`;

        const backendRes = await fetch(backendUrl, {
            method: "GET",
            headers: {
                // Пересылаем cookie и/или Authorization, если они есть
                ...(cookie ? { cookie } : {}),
                ...(auth ? { authorization: auth } : {}),
                // Явно указываем, что ожидаем JSON
                Accept: "application/json",
            },
            // credentials не поддерживается в Next.js fetch on server, cookie передаём через header
        });

        // Если бэкенд вернул не OK — пробрасываем код и тело
        const text = await backendRes.text();
        const contentType = backendRes.headers.get("content-type") ?? "";

        // Попытка распарсить JSON, если это JSON
        let body: any = text;
        if (contentType.includes("application/json")) {
            try {
                body = JSON.parse(text);
            } catch {
                body = text;
            }
        }

        return NextResponse.json(body, { status: backendRes.status });
    } catch (err) {
        console.error("[/api/search] error:", err);
        return NextResponse.json(
            { error: "internal_error", message: "Ошибка на сервере" },
            { status: 500 }
        );
    }
}
