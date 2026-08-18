import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        const backendRes = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/login`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            },
        );

        if (!backendRes.ok) {
            const error = await backendRes.json().catch(() => ({}));
            return NextResponse.json(
                { error: error.message ?? "Login failed" },
                { status: backendRes.status },
            );
        }

        const responseData = await backendRes.json();
        const response = NextResponse.json(
            { data: responseData },
            { status: 200 },
        );

        // Пробрасываем куки от бека
        const setCookie = backendRes.headers.getSetCookie();
        setCookie.forEach((cookie) => {
            response.headers.append("Set-Cookie", cookie);
        });

        return response;
    } catch (err) {
        console.error(err);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 },
        );
    }
}
