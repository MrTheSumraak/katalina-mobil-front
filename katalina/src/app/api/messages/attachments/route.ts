import { proxyMultipart } from "@/lib/api/backend-proxy/backend-proxy"
import { NextRequest } from "next/server"

export function POST(req: NextRequest) {
    return proxyMultipart(req, "/messages/attachments")
}