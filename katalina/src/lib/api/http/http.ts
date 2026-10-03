// import { ChatFetchError } from "@/lib/classes/classes"

// export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.0.3:8081"

// interface ApiEnvelope<T> {
//     status: "ok" | "error"
//     data?: T
//     code?: string
//     message?: string
// }

// // Один и тот же refresh_token в Keycloak одноразовый (ротация refresh-токена).
// // Если несколько запросов ловят 401 одновременно, они не должны каждый по
// // отдельности дёргать /auth/refresh — второй вызов получит уже "использованный"
// // refresh_token и разлогинит пользователя. Поэтому держим один общий промис
// // на все параллельные попытки рефреша ("single-flight").
// let refreshPromise: Promise<boolean> | null = null

// async function refreshSession(): Promise<boolean> {
//     if (!refreshPromise) {
//         refreshPromise = fetch(`${API_URL}/auth/refresh`, {
//             method: "POST",
//             credentials: "include",
//         })
//             .then((res) => res.ok)
//             .catch(() => false)
//             .finally(() => {
//                 // Сбрасываем сразу после разрешения промиса, чтобы следующий
//                 // 401 (уже после текущей волны запросов) снова инициировал рефреш.
//                 refreshPromise = null
//             })
//     }
//     return refreshPromise
// }

// async function doFetch(path: string, init?: RequestInit): Promise<Response> {
//     console.log("Fetching:", path, init)
//     try {
//         return await fetch(`${API_URL}${path}`, {
//             credentials: "include",
//             headers: {
//                 "Content-Type": "application/json",
//                 ...(init?.headers ?? {}),
//             },
//             ...init,
//         })
//     } catch {
//         throw new ChatFetchError("Сеть недоступна", 0, "network_error")
//     }
// }

// export async function apiFetch<T>(path: string, init?: RequestInit, _isRetry = false): Promise<T> {
//     const res = await doFetch(path, init)

//     // access_token протух — пробуем один раз молча продлить сессию через
//     // refresh_token и повторить исходный запрос. Раньше этого не было:
//     // apiFetch бьёт напрямую в бэк и не проходит через middleware (proxy.ts),
//     // где рефреш срабатывает только при переходах между страницами —
//     // поэтому любой запрос данных после протухания access_token (5 минут
//     // по дефолту в Keycloak) сразу считался разлогином.
//     if (res.status === 401 && !_isRetry && path !== "/auth/refresh") {
//         const refreshed = await refreshSession()
//         if (refreshed) {
//             return apiFetch<T>(path, init, true)
//         }
//     }

//     let body: ApiEnvelope<T> | T | null = null
//     try {
//         body = await res.json()
//     } catch {
//         body = null
//     }

//     if (!res.ok) {
//         const err = (body as ApiEnvelope<T>) ?? {}
//         throw new ChatFetchError(
//             err?.message || `Ошибка запроса (${res.status})`,
//             res.status,
//             err?.code
//         )
//     }

//     if (body && typeof body === "object" && "status" in (body as object)) {
//         const envelope = body as ApiEnvelope<T>
//         if (envelope.status === "error") {
//             throw new ChatFetchError(envelope.message || "Ошибка", res.status, envelope.code)
//         }
//         return envelope.data as T
//     }

//     // Ответ без обёртки — считаем, что это и есть данные
//     return body as T
// }

import { ChatFetchError } from "@/lib/classes/classes"

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.0.3:8081"

interface ApiEnvelope<T> {
    status: "ok" | "error"
    data?: T
    code?: string
    message?: string
}

// Один и тот же refresh_token в Keycloak одноразовый (ротация refresh-токена).
// Если несколько запросов ловят 401 одновременно, они не должны каждый по
// отдельности дёргать /auth/refresh — второй вызов получит уже "использованный"
// refresh_token и разлогинит пользователя. Поэтому держим один общий промис
// на все параллельные попытки рефреша ("single-flight").
let refreshPromise: Promise<boolean> | null = null

// Экспортирована отдельно: uploadAttachment.ts бьёт в бэк через fetch с
// FormData напрямую (apiFetch форсит Content-Type: application/json, что
// ломает multipart boundary), но ему тоже нужен тот же single-flight
// рефреш при 401 — чтобы не плодить вторую гонку за refresh_token.
export async function refreshSession(): Promise<boolean> {
    if (!refreshPromise) {
        refreshPromise = fetch(`${API_URL}/auth/refresh`, {
            method: "POST",
            credentials: "include",
        })
            .then((res) => res.ok)
            .catch(() => false)
            .finally(() => {
                // Сбрасываем сразу после разрешения промиса, чтобы следующий
                // 401 (уже после текущей волны запросов) снова инициировал рефреш.
                refreshPromise = null
            })
    }
    return refreshPromise
}

async function doFetch(path: string, init?: RequestInit): Promise<Response> {
    try {
        return await fetch(`${API_URL}${path}`, {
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
}

export async function apiFetch<T>(path: string, init?: RequestInit, _isRetry = false): Promise<T> {
    const res = await doFetch(path, init)

    // access_token протух — пробуем один раз молча продлить сессию через
    // refresh_token и повторить исходный запрос. Раньше этого не было:
    // apiFetch бьёт напрямую в бэк и не проходит через middleware (proxy.ts),
    // где рефреш срабатывает только при переходах между страницами —
    // поэтому любой запрос данных после протухания access_token (5 минут
    // по дефолту в Keycloak) сразу считался разлогином.
    if (res.status === 401 && !_isRetry && path !== "/auth/refresh") {
        const refreshed = await refreshSession()
        if (refreshed) {
            return apiFetch<T>(path, init, true)
        }
    }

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