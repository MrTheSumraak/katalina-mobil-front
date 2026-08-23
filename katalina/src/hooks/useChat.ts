"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchMessages } from "@/lib/api/getMessages/getMessages"
import { markChatAsRead } from "@/lib/api/markChatRead/markChatRead"
import { ChatFetchError } from "@/lib/classes/classes"

export interface Message {
    id: string
    chatId: string
    senderId: string
    content: string
    type: string
    createdAt?: string
    pending?: boolean // локальный флаг для оптимистичной отправки
}

interface PresenceEvent {
    event: "presence"
    userId: string
    isOnline: boolean
    lastSeenAt?: string
}

interface UseChatOptions {
    chatId: string
    senderId: string | undefined
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://192.168.0.3:8081"

function isPresenceEvent(data: unknown): data is PresenceEvent {
    return typeof data === "object" && data !== null && (data as any).event === "presence"
}

export function useChat({ chatId, senderId }: UseChatOptions) {
    const queryClient = useQueryClient()
    const queryKey = ["messages", chatId]

    const {
        data: messages = [],
        isLoading,
        error: queryError,
    } = useQuery({
        queryKey,
        queryFn: () => fetchMessages(chatId),
        enabled: Boolean(chatId),
        staleTime: 10 * 1000,
    })

    useEffect(() => {
        if (chatId) markChatAsRead(chatId)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatId])

    const [isConnected, setIsConnected] = useState(false)
    const [wsError, setWsError] = useState<string | null>(null)
    const [companionOnline, setCompanionOnline] = useState<boolean | null>(null)
    const [companionLastSeenAt, setCompanionLastSeenAt] = useState<string | null>(null)

    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const reconnectAttemptsRef = useRef(0)

    const connect = useCallback(() => {
        if (!chatId) return

        const ws = new WebSocket(`${WS_URL}/ws?chatId=${chatId}`)
        wsRef.current = ws
        console.log('WS: ',ws)

        ws.onopen = () => {
            setIsConnected(true)
            setWsError(null)
            reconnectAttemptsRef.current = 0
        }

        ws.onmessage = (event) => {
            let data: unknown
            try {
                data = JSON.parse(event.data)
            } catch {
                console.error("[useChat] parse error:", event.data)
                return
            }

            if (isPresenceEvent(data)) {
                if (data.userId !== senderId) {
                    setCompanionOnline(data.isOnline)
                    setCompanionLastSeenAt(data.lastSeenAt ?? null)
                }
                return
            }

            const msg = data as Message
            queryClient.setQueryData<Message[]>(queryKey, (prev = []) => {
                if (prev.some((m) => m.id === msg.id)) return prev

                // заменяем свой же оптимистичный (pending) дубль реальным сообщением
                const optimisticIdx = prev.findIndex(
                    (m) => m.pending && m.senderId === msg.senderId && m.content === msg.content
                )
                if (optimisticIdx !== -1) {
                    const next = [...prev]
                    next[optimisticIdx] = msg
                    return next
                }

                return [...prev, msg]
            })
        }

        ws.onclose = (event) => {
            setIsConnected(false)
            if (event.code !== 1000 && reconnectAttemptsRef.current < 5) {
                const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, 10000)
                reconnectAttemptsRef.current += 1
                reconnectTimeoutRef.current = setTimeout(connect, delay)
            }
        }

        ws.onerror = () => {
            setWsError("Ошибка соединения с сервером")
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatId, senderId])

    useEffect(() => {
        connect()
        return () => {
            reconnectTimeoutRef.current && clearTimeout(reconnectTimeoutRef.current)
            wsRef.current?.close(1000, "component unmount")
        }
    }, [connect])

    const sendMessage = useCallback(
        (content: string): boolean => {
            const trimmed = content.trim()
            if (!trimmed) return false

            if (!senderId) {
                setWsError("Не удалось определить пользователя, перезайдите")
                return false
            }

            if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
                console.log('DEBAG WS: ', wsRef.current, wsRef.current?.readyState)
                setWsError("Нет соединения, попробуй позже")
                return false
            }

            // оптимистично показываем сообщение сразу, пока ждём ответ по WS
            const optimistic: Message = {
                id: `tmp-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                chatId,
                senderId,
                content: trimmed,
                type: "text",
                createdAt: new Date().toISOString(),
                pending: true,
            }
            queryClient.setQueryData<Message[]>(queryKey, (prev = []) => [...prev, optimistic])

            wsRef.current.send(
                JSON.stringify({
                    chatId,
                    senderId,
                    content: trimmed,
                    type: "text",
                })
            )
            return true
        },
        [chatId, senderId, queryClient, queryKey]
    )

    const error =
        wsError ??
        (queryError instanceof ChatFetchError && queryError.status === 401
            ? "Сессия истекла"
            : queryError
                ? "Не удалось загрузить сообщения"
                : null)

    return {
        messages,
        sendMessage,
        isConnected,
        isLoading,
        error,
        companionOnline,
        companionLastSeenAt,
    }
}