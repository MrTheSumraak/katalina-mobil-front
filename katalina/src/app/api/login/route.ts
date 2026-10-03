import { NextResponse } from "next/server";

const BACK_URL = process.env.BACKEND_URL ?? "http://localhost:8081"

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json({ error: "Введите email и пароль" }, { status: 400 });
        }

        console.log('BACK_URL: ', BACK_URL)

        const backendRes = await fetch(`${BACK_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        const backendJson = await backendRes.json().catch(() => ({}));

        if (!backendRes.ok) {
            // бек отдаёт { status:"error", code, message } — берём message
            return NextResponse.json(
                { error: backendJson.message ?? "Не удалось войти" },
                { status: backendRes.status },
            );
        }

        // backendJson: { status: "ok", data: <профиль или null> }
        const response = NextResponse.json({ data: backendJson.data ?? null }, { status: 200 });

        backendRes.headers.getSetCookie().forEach((cookie) => {
            response.headers.append("Set-Cookie", cookie);
        });

        return response;
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}