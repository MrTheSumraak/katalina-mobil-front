// import { Message } from "@/hooks/useChat"
// import { ChatFetchError } from "@/lib/classes/classes"

// const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.0.3:8081'


// export async function fetchMessages(chatId: string): Promise<Message[]> {
//     const res = await fetch(`${API_URL}/messages?chatId=${chatId}`, {
//         credentials: "include",
//     })

//     if (!res.ok) {
//         throw new ChatFetchError(`HTTP ${res.status}`, res.status)
//     }

//     const data: Message[] = await res.json()
//     return data ?? []
// }


import { Message } from "@/hooks/useChat"
import { apiFetch } from "../http/http"

export async function fetchMessages(chatId: string): Promise<Message[]> {
    if (!chatId) return []
    return apiFetch<Message[]>(`/messages?chatId=${encodeURIComponent(chatId)}`)
}