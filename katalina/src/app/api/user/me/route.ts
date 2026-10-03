// import { NextRequest, NextResponse } from "next/server";

// const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8081";

// export async function GET(req: NextRequest) {
//     const res = await fetch(`${BACKEND_URL}/users/me`, {
//         headers: {
//             cookie: req.headers.get("cookie") ?? "",
//         },
//     });

//     const data = await res.json();

//     if (!res.ok) {
//         return NextResponse.json(data, { status: res.status });
//     }

//     return NextResponse.json(data);
// }

import { proxyToBackend } from "@/lib/api/backend-proxy/backend-proxy"
import { NextRequest } from "next/server"

// PATCH /users/me на бэке требует username непустым при КАЖДОМ вызове —
// это не точечное обновление одного поля, а полная перезапись профиля
// с точки зрения username (см. handlers/update_me.go). Для точечной
// смены имени/био/телефона/дня рождения есть отдельные роуты рядом.
export function PATCH(req: NextRequest) {
    return proxyToBackend(req, "/users/me")
}