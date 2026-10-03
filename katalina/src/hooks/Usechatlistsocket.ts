"use client"

import { useEffect, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { GetChatsResponse, GetChatsResponseItem } from "@/lib/types.ts/responseType"

interface PresenceEvent {
    event: "presence"
    userId: string
    isOnline: boolean
    lastSeenAt?: string
}

interface IncomingMessage {
    id: string
    chatId: string
    senderId: string
    content: string
    type: string
    createdAt: string
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://192.168.0.3:8081"

function isPresenceEvent(data: unknown): data is PresenceEvent {
    return typeof data === "object" && data !== null && (data as any).event === "presence"
}

/**
 * Держит один сокет /ws/notifications, пока смонтирован экран списка
 * чатов, и патчит кэш ["chats"] напрямую из входящих событий.
 *
 * Раньше список обновлялся только двумя способами: открыть конкретный
 * диалог (у него свой отдельный /ws?chatId=X, но он не трогает кэш
 * списка) или перезагрузить страницу. Пока юзер просто смотрит список —
 * у него не было вообще ни одного открытого WS-соединения.
 */
export function useChatListSocket(meId: string | undefined) {
    const queryClient = useQueryClient()
    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const reconnectAttemptsRef = useRef(0)

    useEffect(() => {
        if (!meId) return

        const connect = () => {
            const ws = new WebSocket(`${WS_URL}/ws/notifications`)
            wsRef.current = ws

            ws.onopen = () => {
                reconnectAttemptsRef.current = 0
            }

            ws.onmessage = (event) => {
                let data: unknown
                try {
                    data = JSON.parse(event.data)
                } catch {
                    return
                }

                if (isPresenceEvent(data)) {
                    queryClient.setQueryData<GetChatsResponse>(["chats"], (prev) =>
                        prev?.map((chat) =>
                            chat.companionId === data.userId ? { ...chat, online: data.isOnline } : chat
                        )
                    )
                    return
                }

                const msg = data as IncomingMessage
                if (!msg.chatId) return

                queryClient.setQueryData<GetChatsResponse>(["chats"], (prev) => {
                    if (!prev) return prev
                    const idx = prev.findIndex((c) => c.id === msg.chatId)
                    // Сообщение в чате, которого ещё нет в списке (например,
                    // только что создали новую группу/диалог) — проще
                    // перезапросить список целиком при следующей
                    // возможности, чем собирать недостающие поля (name,
                    // avatarUrl и т.п.) вручную из одного WS-события.
                    if (idx === -1) {
                        queryClient.invalidateQueries({ queryKey: ["chats"] })
                        return prev
                    }

                    const updated: GetChatsResponseItem = {
                        ...prev[idx],
                        lastMessage: {
                            content: msg.content,
                            senderId: msg.senderId,
                            sentAt: msg.createdAt,
                        },
                        unreadCount: msg.senderId === meId ? prev[idx].unreadCount : prev[idx].unreadCount + 1,
                    }

                    // Поднимаем чат с новым сообщением наверх — как во
                    // всех мессенджерах.
                    const next = prev.filter((_, i) => i !== idx)
                    next.unshift(updated)
                    return next
                })
            }

            ws.onclose = (event) => {
                if (event.code !== 1000 && reconnectAttemptsRef.current < 5) {
                    const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, 10000)
                    reconnectAttemptsRef.current += 1
                    reconnectTimeoutRef.current = setTimeout(connect, delay)
                }
            }
        }

        connect()

        return () => {
            reconnectTimeoutRef.current && clearTimeout(reconnectTimeoutRef.current)
            wsRef.current?.close(1000, "component unmount")
        }
    }, [meId, queryClient])
}