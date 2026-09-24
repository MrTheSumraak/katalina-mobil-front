import { NextRequest, NextResponse } from "next/server"

/**
 * Прокси-роут для PATCH /users/me/bio. См. app/api/users/me/phone —
 * та же логика, тот же шаблон.
 */
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8081"

export async function PATCH(req: NextRequest) {
    const body = await req.text()

    const backendRes = await fetch(`${BACKEND_URL}/users/me/bio`, {
        method: "PATCH",
        headers: {
            "Content-Type": req.headers.get("content-type") ?? "application/json",
            cookie: req.headers.get("cookie") ?? "",
        },
        body,
    })

    return forwardResponse(backendRes)
}

async function forwardResponse(backendRes: Response) {
    const body = await backendRes.text()
    return new NextResponse(body, {
        status: backendRes.status,
        headers: {
            "Content-Type": backendRes.headers.get("content-type") ?? "application/json",
        },
    })
}