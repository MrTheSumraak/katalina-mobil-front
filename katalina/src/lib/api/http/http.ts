import { ChatFetchError } from "@/lib/classes/classes"

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.0.3:8081"

interface ApiEnvelope<T> {
    status: "ok" | "error"
    data?: T
    code?: string
    message?: string
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
    let res: Response
    try {
        res = await fetch(`${API_URL}${path}`, {
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                ...(init?.headers ?? {}),
            },
            ...init,
        })
    } catch {
        throw new ChatFetchError("Сеть недоступна", 0, "network_error")
    }

    // Некоторые старые ручки бэка (например /messages) исторически могли
    // отдавать голый JSON без обёртки {status, data} — парсим терпимо.
    let body: ApiEnvelope<T> | T | null = null
    try {
        body = await res.json()
    } catch {
        body = null
    }

    if (!res.ok) {
        const err = (body as ApiEnvelope<T>) ?? {}
        throw new ChatFetchError(
            err?.message || `Ошибка запроса (${res.status})`,
            res.status,
            err?.code
        )
    }

    if (body && typeof body === "object" && "status" in (body as object)) {
        const envelope = body as ApiEnvelope<T>
        if (envelope.status === "error") {
            throw new ChatFetchError(envelope.message || "Ошибка", res.status, envelope.code)
        }
        return envelope.data as T
    }

    // Ответ без обёртки — считаем, что это и есть данные
    return body as T
}