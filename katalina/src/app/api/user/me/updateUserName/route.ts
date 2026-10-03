import { proxyToBackend } from "@/lib/api/backend-proxy/backend-proxy"
import { NextRequest } from "next/server"

export function PATCH(req: NextRequest) {
    return proxyToBackend(req, "/users/me/username")
}