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

// Сколько последних id сообщений держим в памяти для дедупа — не нужно
// хранить вечно, важно только отсечь дубль от повторной доставки, которая
// случается в узком окне в несколько секунд (см. комментарий про
// isCancelled ниже), а не отследить вообще все сообщения за всю историю.
const SEEN_IDS_LIMIT = 200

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
    const seenMessageIdsRef = useRef<string[]>([])

    useEffect(() => {
        if (!meId) return

        // БАГ РАНЬШЕ: в dev-режиме React (StrictMode) эффект монтируется
        // дважды подряд (mount → cleanup → mount). close() на сокете,
        // который ещё не успел завершить handshake, не всегда репортит
        // code 1000 — браузер может отдать 1006 ("abnormal closure"),
        // потому что соединение оборвано ДО того, как оно реально
        // открылось. Реконнект-логика ниже реагировала на любой код,
        // кроме 1000, и переоткрывала "лишний" сокет поверх уже живого
        // от второго монтирования — оба получали одни и те же события,
        // и счётчик непрочитанных прибавлялся за каждое сообщение дважды.
        //
        // Фикс: isCancelled — что бы ни случилось с СТАРЫМ сокетом после
        // того, как эффект уже очищен (следующий рендер его больше не
        // хочет), onclose этого старого сокета не должен пытаться
        // переподключаться — за реконнект отвечает только актуальный,
        // ещё не отменённый экземпляр эффекта.
        let isCancelled = false

        const connect = () => {
            if (isCancelled) return

            const ws = new WebSocket(`${WS_URL}/ws/notifications`)
            wsRef.current = ws

            ws.onopen = () => {
                reconnectAttemptsRef.current = 0
            }

            ws.onmessage = (event) => {
                if (isCancelled) return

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
                if (!msg.chatId || !msg.id) return

                // Дополнительная защита от повторной доставки (та же гонка
                // при дубле соединения, но теперь уже не как первопричина,
                // а как подстраховка — даже если где-то ещё протечёт
                // дубль, счётчик от этого не съедет).
                if (seenMessageIdsRef.current.includes(msg.id)) return
                seenMessageIdsRef.current.push(msg.id)
                if (seenMessageIdsRef.current.length > SEEN_IDS_LIMIT) {
                    seenMessageIdsRef.current.shift()
                }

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
                if (isCancelled) return
                if (event.code !== 1000 && reconnectAttemptsRef.current < 5) {
                    const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, 10000)
                    reconnectAttemptsRef.current += 1
                    reconnectTimeoutRef.current = setTimeout(connect, delay)
                }
            }
        }

        connect()

        return () => {
            isCancelled = true
            reconnectTimeoutRef.current && clearTimeout(reconnectTimeoutRef.current)
            wsRef.current?.close(1000, "component unmount")
        }
    }, [meId, queryClient])
}