import { NextRequest, NextResponse } from "next/server"

/**
 * Прокси-роут для /users/me/avatar на Go-бэкенде.
 *
 * Зачем прокси, а не прямой fetch с клиента на бэк:
 *  - браузер стучится на свой же origin (/api/...), никакого CORS
 *    на клиенте настраивать не нужно;
 *  - куку access_token (HttpOnly) читает и форвардит сервер Next.js,
 *    а не JS в браузере — этого и не сделать иначе, т.к. HttpOnly-куки
 *    недоступны из JS.
 *
 * BACKEND_URL — адрес Go-бэкенда, по умолчанию как в main.go (:8081).
 * Задай его в .env(.local): BACKEND_URL=http://localhost:8081
 */
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8081"

// POST /api/users/me/avatar — загрузить новую аватарку.
// Тело — multipart/form-data с полем "avatar", пробрасываем как есть,
// не разбирая на сервере Next.js (иначе пришлось бы пересобирать multipart).
export async function POST(req: NextRequest) {
    const backendRes = await fetch(`${BACKEND_URL}/users/me/avatar`, {
        method: "POST",
        headers: {
            // Content-Type обязателен целиком, вместе с multipart boundary —
            // без него Go не разберёт форму.
            "Content-Type": req.headers.get("content-type") ?? "",
            cookie: req.headers.get("cookie") ?? "",
        },
        body: req.body,
        // @ts-expect-error — duplex обязателен в Node/undici при стриминге body,
        // но пока не описан в типах DOM fetch.
        duplex: "half",
    })

    return forwardResponse(backendRes)
}

// DELETE /api/users/me/avatar — убрать текущую аватарку.
export async function DELETE(req: NextRequest) {
    const backendRes = await fetch(`${BACKEND_URL}/users/me/avatar`, {
        method: "DELETE",
        headers: {
            cookie: req.headers.get("cookie") ?? "",
        },
    })

    return forwardResponse(backendRes)
}

async function forwardResponse(backendRes: Response) {
    const body = await backendRes.text()
    const res = new NextResponse(body, {
        status: backendRes.status,
        headers: {
            "Content-Type": backendRes.headers.get("content-type") ?? "application/json",
        },
    })

    // На случай, если бэкенд когда-нибудь начнёт ротацию токенов на этом
    // роуте — форвардим Set-Cookie обратно браузеру.
    const setCookie = backendRes.headers.get("set-cookie")
    if (setCookie) {
        res.headers.set("set-cookie", setCookie)
    }

    return res
}