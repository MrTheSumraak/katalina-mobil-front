import { NextResponse } from "next/server";

export async function POST() {
    const response = NextResponse.json({ status: "ok" });

    // Удаляем куки на стороне браузера
    response.cookies.set("access_token", "", { maxAge: -1, path: "/" });
    response.cookies.set("refresh_token", "", { maxAge: -1, path: "/" });

    return response;
}