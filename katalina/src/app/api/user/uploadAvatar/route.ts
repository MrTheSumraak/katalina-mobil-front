import { proxyMultipart, proxyToBackend } from "@/lib/api/backend-proxy/backend-proxy"
import { NextRequest } from "next/server"

export function POST(req: NextRequest) {
    return proxyMultipart(req, "/users/me/avatar")
}

export function DELETE(req: NextRequest) {
    return proxyToBackend(req, "/users/me/avatar")
}