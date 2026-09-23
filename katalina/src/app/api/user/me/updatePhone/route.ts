import { NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8081"

export async function PATCH(req: NextRequest) {
    // console.log('REQ: ', req);
    const backendUrl = `${BACKEND_URL}/users/me/phone`
    // Проверка авторизации: пробуем взять cookie или Authorization header
    const cookie = req.headers.get("cookie");
    const auth = req.headers.get("authorization");
    if (!cookie && !auth) {
        return NextResponse.json(
            { error: "unauthorized", message: "Требуется авторизация" },
            { status: 401 }
        );
    }

    try {
        const backendRes = await fetch(backendUrl, {
            method: "PATCH",
            headers: {
                "Content-Type": req.headers.get("content-type") ?? "application/json",
                ...(cookie ? { cookie } : {}),
                ...(auth ? { authorization: auth } : {}),
                // Cookie автоматически будет отправлен браузером;
                // в Node среде fetch не использует cookies из заголовков запроса так,
                // как это делает браузер. Если у тебя авторизация через куки —
                // нужно убедиться, что они корректно пробрасываются средой выполнения.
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

async function forwardResponse(backendRes: Response) {
    const body = await backendRes.text()

    const res = new NextResponse(body, {
        status: backendRes.status,
        headers: {
            "Content-Type": backendRes.headers.get("content-type") ?? "application/json",
        },
    })

    // Корректно пробрасываем все Set-Cookie заголовки
    const setCookies = backendRes.headers.getAll("set-cookie")
    for (const cookie of setCookies) {
        res.headers.append("set-cookie", cookie)
    }

    return res
}
