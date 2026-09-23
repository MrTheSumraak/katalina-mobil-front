import { NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8081"

export async function PATCH(req: NextRequest) {
    const backendUrl = `${BACKEND_URL}/users/me/birthday`

    try {
        const backendRes = await fetch(backendUrl, {
            method: "PATCH",
            headers: {
                "Content-Type": req.headers.get("content-type") ?? "application/json",
            },
            body: req.body,
        })

        return forwardResponse(backendRes)
    } catch (error) {
        console.error("Proxy error:", error)
        return new NextResponse(JSON.stringify({ error: "Backend unreachable" }), {
            status: 502,
            headers: { "Content-Type": "application/json" },
        })
    }
}

// Тот же forwardResponse, что и выше
async function forwardResponse(backendRes: Response) {
    const body = await backendRes.text()
    const res = new NextResponse(body, {
        status: backendRes.status,
        headers: {
            "Content-Type": backendRes.headers.get("content-type") ?? "application/json",
        },
    })

    const setCookies = backendRes.headers.getAll("set-cookie")
    for (const cookie of setCookies) {
        res.headers.append("set-cookie", cookie)
    }

    return res
}
