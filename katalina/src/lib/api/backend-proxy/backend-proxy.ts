import { NextRequest, NextResponse } from "next/server"

// lib/api/backend-proxy.ts — сознательно НЕ "proxy.ts" и НЕ в корне проекта.
// Корневой proxy.ts (бывший middleware.ts) — специальный файл-конвенция
// Next.js, который сам фреймворк запускает перед рендерингом страниц.
// Этот файл — обычная функция, которую МЫ вызываем руками из route.ts,
// чтобы переслать запрос на Go-бэк. Разные вещи, разные папки, разные
// имена — чтобы в коде это тоже не путалось, как путалось в голове.

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8081"

/**
 * Общий прокси для JSON-роутов (PATCH/POST/PUT/DELETE с обычным телом,
 * не multipart). Берёт метод/тело/куку из входящего запроса, шлёт на
 * бэк по указанному пути и честно транслирует ответ обратно —
 * статус, тело, Content-Type, Set-Cookie.
 *
 * Использование в конкретном роуте — буквально одна строка на метод:
 *
 *   export function PATCH(req: NextRequest) {
 *       return proxyToBackend(req, "/users/me/phone")
 *   }
 *
 * Не подходит для multipart (загрузка файлов) — там нужен стриминг
 * req.body с duplex: "half", см. proxyMultipart ниже.
 */
export async function proxyToBackend(req: NextRequest, backendPath: string) {
    try {
        const body = await req.text()

        const backendRes = await fetch(`${BACKEND_URL}${backendPath}${req.nextUrl.search}`, {
            method: req.method,
            headers: {
                "Content-Type": req.headers.get("content-type") ?? "application/json",
                cookie: req.headers.get("cookie") ?? "",
            },
            body: req.method === "GET" || req.method === "DELETE" ? undefined : body,
        })

        return await forwardResponse(backendRes)
    } catch (error) {
        console.error(`Proxy error [${req.method} ${backendPath}]:`, error)
        return NextResponse.json({ error: "backend_unreachable", message: "Бэкенд недоступен" }, { status: 502 })
    }
}

/**
 * То же самое, но для multipart (загрузка файлов) — тело нельзя прочитать
 * через .text(), стримим как есть. duplex: "half" обязателен в Node при
 * передаче ReadableStream в fetch — см. app/api/users/me/avatar.
 */
export async function proxyMultipart(req: NextRequest, backendPath: string) {
    try {
        const backendRes = await fetch(`${BACKEND_URL}${backendPath}${req.nextUrl.search}`, {
            method: req.method,
            headers: {
                "Content-Type": req.headers.get("content-type") ?? "",
                cookie: req.headers.get("cookie") ?? "",
            },
            body: req.body,
            // @ts-expect-error — duplex обязателен в Node/undici при стриминге body,
            // но пока не описан в типах DOM fetch.
            duplex: "half",
        })

        return await forwardResponse(backendRes)
    } catch (error) {
        console.error(`Proxy error [${req.method} ${backendPath}]:`, error)
        return NextResponse.json({ error: "backend_unreachable", message: "Бэкенд недоступен" }, { status: 502 })
    }
}

async function forwardResponse(backendRes: Response) {
    const body = await backendRes.text()

    const res = new NextResponse(body, {
        status: backendRes.status,
        headers: {
            "Content-Type": backendRes.headers.get("content-type") ?? "application/json",
        },
    })

    for (const cookie of backendRes.headers.getSetCookie()) {
        res.headers.append("set-cookie", cookie)
    }

    return res
}