"use client"

import { fetchChat } from "@/lib/api/getChats/getChats"
import { useQuery } from "@tanstack/react-query"

export function useChatInfo(chatId: string) {
    return useQuery({
        queryKey: ["chat", chatId],
        queryFn: () => fetchChat(chatId),
        enabled: Boolean(chatId),
        staleTime: 30 * 1000,
    })
}