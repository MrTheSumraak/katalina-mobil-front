import { GetChatsResponse } from "@/lib/types.ts/responseType"
import { apiFetch } from "../http/http"

export const getChats = async (): Promise<GetChatsResponse> => {
    return apiFetch<GetChatsResponse>(`/chats/list`)
}

export interface ChatInfo {
    id: string
    type: string
    createdAt: string
    companionId: string
    name: string
    avatarUrl: string | null
    online: boolean
    lastSeenAt: string | null
    lastMessage: {
        content: string | null
        senderId: string | null
        sentAt: string | null
    }
    unreadCount: number
}

export async function fetchChat(chatId: string): Promise<ChatInfo> {
    return apiFetch<ChatInfo>(`/chats/${encodeURIComponent(chatId)}`)
}

export async function createChat(userId: string): Promise<{ id: string }> {
    return apiFetch<{ id: string }>(`/chats`, {
        method: "POST",
        body: JSON.stringify({ userId }),
    })
}