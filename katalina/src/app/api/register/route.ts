// import { NextResponse } from "next/server";

// export async function POST(req: Request) {
//     // console.log(" req", req);
//     try {
//         const { firstName, lastName, userName, email, password } =
//             await req.json();

//         const backendRes = await fetch(
//             `${process.env.NEXT_PUBLIC_BACKEND_URL}/register`,
//             {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json",
//                 },
//                 body: JSON.stringify({
//                     firstName,
//                     lastName,
//                     userName,
//                     email,
//                     password,
//                 }),
//             },
//         );

//         if (!backendRes.ok) {
//             const error = await backendRes.json().catch(() => ({}));
//             return NextResponse.json(
//                 { error: "Backend registration failed" },
//                 { status: 500 },
//             );
//         }

//         const responseData = await backendRes.json();
//         console.log(responseData);
//         const response = NextResponse.json(
//             { data: responseData },
//             { status: 200 },
//         );
//         const setCookie = backendRes.headers.getSetCookie();
//         setCookie.forEach((cookie) => {
//             response.headers.append("Set-Cookie", cookie);
//         });

//         return response;
//     } catch (err) {
//         console.error(err);
//         return NextResponse.json(
//             { error: "Internal server error" },
//             { status: 500 },
//         );
//     }
// }

import { NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8081";

export async function POST(req: Request) {
    try {
        const { firstName, lastName, userName, email, password } =
            await req.json();

        const backendRes = await fetch(
            `${BACKEND_URL}/register`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ firstName, lastName, userName, email, password }),
            },
        );

        const backendJson = await backendRes.json().catch(() => ({}));

        if (!backendRes.ok) {
            return NextResponse.json(
                { error: backendJson.message ?? "Backend registration failed" },
                { status: backendRes.status },
            );
        }

        const response = NextResponse.json(
            { data: backendJson.data ?? null },
            { status: 200 },
        );
        backendRes.headers.getSetCookie().forEach((cookie) => {
            response.headers.append("Set-Cookie", cookie);
        });

        return response;
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}