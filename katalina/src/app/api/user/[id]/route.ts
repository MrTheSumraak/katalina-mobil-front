import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8081";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id?: string }> }
) {
    try {
        const { id } = await params;
        if (!id) {
            return NextResponse.json({ error: "missing_id", message: "User id is required" }, { status: 400 });
        }

        const cookie = req.headers.get("cookie");
        const auth = req.headers.get("authorization");
        if (!cookie && !auth) {
            return NextResponse.json({ error: "unauthorized", message: "Authentication required" }, { status: 401 });
        }

        const backendUrl = `${API_URL}/users/${encodeURIComponent(id)}`;

        const backendRes = await fetch(backendUrl, {
            method: "GET",
            headers: {
                Accept: "application/json",
                ...(cookie ? { cookie } : {}),
                ...(auth ? { authorization: auth } : {}),
            },
        });

        const text = await backendRes.text();
        const contentType = backendRes.headers.get("content-type") ?? "";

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
        console.error("[/api/users/[id]] error:", err);
        return NextResponse.json({ error: "internal_error", message: "Server error" }, { status: 500 });
    }
}
