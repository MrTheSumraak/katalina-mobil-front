import { NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8081"

// Универсальный обработчик для PATCH/PUT
export async function PATCH(req: NextRequest) {
    return handleRequest(req)
}
export async function PUT(req: NextRequest) {
    return handleRequest(req)
}

async function handleRequest(req: NextRequest) {
    try {
        const backendUrl = `${BACKEND_URL}/users/me/phone${req.nextUrl.search}`

        // Читаем тело один раз
        const rawBody = await req.text()

        const backendRes = await fetch(backendUrl, {
            method: req.method,
            headers: {
                // Принудительно указываем правильный тип для Go-декодера
                "Content-Type": "application/json",
                cookie: req.headers.get("cookie") || "",
            },
            body: rawBody,
        })

        return forwardResponse(backendRes, rawBody)
    } catch (e) {
        console.error(e)
        return NextResponse.json({ error: "Proxy failed" }, { status: 502 })
    }
}

function forwardResponse(backendRes: Response, originalBody: string) {
    const contentType = backendRes.headers.get("content-type") || "application/json"

    // Оптимизация: не читаем тело заново, если оно нам не нужно для логики
    const responseInit: ResponseInit = {
        status: backendRes.status,
        headers: {
            "Content-Type": contentType,
        },
    }

    const setCookie = backendRes.headers.get("set-cookie")
    if (setCookie) {
        responseInit.headers["set-cookie"] = setCookie
    }

    // Возвращаем оригинальное тело, которое уже считали
    return new NextResponse(originalBody, responseInit)
}