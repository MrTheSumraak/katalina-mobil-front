import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8081";

export async function GET(req: NextRequest) {
    const res = await fetch(`${BACKEND_URL}/chats/list`, {
        headers: {
            cookie: req.headers.get("cookie") ?? "",
        },
    });

    const data = await res.json();

    if (!res.ok) {
        return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);
}