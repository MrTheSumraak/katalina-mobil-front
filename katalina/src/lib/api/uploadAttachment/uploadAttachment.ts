import { ChatFetchError } from "@/lib/classes/classes"
import { refreshSession } from "@/lib/api/http/http"

export interface UploadedAttachment {
    attachmentUrl: string
    attachmentType: "image" | "video" | "file"
    attachmentName: string
    attachmentSize: number
    attachmentMime: string
}

interface ApiEnvelope<T> {
    status: "ok" | "error"
    data?: T
    code?: string
    message?: string
}

async function doUpload(chatId: string, file: File): Promise<Response> {
    const formData = new FormData()
    formData.append("file", file)

    // Content-Type НЕ указываем сами — браузер сам проставит
    // multipart/form-data с правильным boundary. Если задать вручную (как
    // это делает apiFetch по умолчанию для JSON), boundary потеряется и
    // бэк не сможет распарсить форму — поэтому тут обычный fetch, а не apiFetch.
    return fetch(`/api/messages/attachments?chatId=${encodeURIComponent(chatId)}`, {
        method: "POST",
        credentials: "include",
        body: formData,
    })
}

export async function uploadAttachment(
    chatId: string,
    file: File,
    _isRetry = false
): Promise<UploadedAttachment> {
    const res = await doUpload(chatId, file)

    // Та же логика single-flight рефреша, что и в apiFetch — см. комментарий
    // там же про ротацию refresh_token в Keycloak.
    if (res.status === 401 && !_isRetry) {
        const refreshed = await refreshSession()
        if (refreshed) {
            return uploadAttachment(chatId, file, true)
        }
    }

    let body: ApiEnvelope<UploadedAttachment> | null = null
    try {
        body = await res.json()
    } catch {
        body = null
    }

    if (!res.ok || body?.status !== "ok") {
        throw new ChatFetchError(
            body?.message || `Не удалось загрузить файл (${res.status})`,
            res.status,
            body?.code
        )
    }

    return body.data as UploadedAttachment
}