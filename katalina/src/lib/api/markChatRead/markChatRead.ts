import { apiFetch } from "../http/http"

export async function markChatAsRead(chatId: string): Promise<void> {
    try {
        await apiFetch<null>(`/chats/read?chatId=${encodeURIComponent(chatId)}`, {
            method: "POST",
        })
    } catch (err) {
        console.warn("[markChatAsRead] failed:", err)
    }
}