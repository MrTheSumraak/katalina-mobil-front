"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchMessages } from "@/lib/api/getMessages/getMessages"
import { ChatFetchError } from "@/lib/classes/classes"

export interface Message {
    id: string
    chatId: string
    senderId: string
    content: string
    type: string
    createdAt?: string
}

interface UseChatOptions {
    chatId: string
    senderId: string | undefined
}


const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8081"
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.0.3:8081'


async function markChatAsRead(chatId: string): Promise<void> {
    // best-effort — если не прошло, не блокируем UI и не считаем это фатальной ошибкой
    try {
        await fetch(`${API_URL}/chats/read?chatId=${chatId}`, {
            method: "POST",
            credentials: "include",
        })
    } catch (err) {
        console.warn("[useChat] markAsRead failed:", err)
    }
}


export function useChat({ chatId, senderId }: UseChatOptions) {
    const queryClient = useQueryClient()
    const queryKey = ["messages", chatId]

    // --- История сообщений ---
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

    // Помечаем чат прочитанным один раз после успешной загрузки истории
    useEffect(() => {
        if (chatId && !isLoading && messages.length >= 0) {
            markChatAsRead(chatId)
        }
        // намеренно не добавляем messages/isLoading в зависимости —
        // нужно сработать один раз при смене чата, не при каждом обновлении списка
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatId])

    // --- WebSocket ---
    const [isConnected, setIsConnected] = useState(false)
    const [wsError, setWsError] = useState<string | null>(null)
    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const reconnectAttemptsRef = useRef(0)

    const connect = useCallback(() => {
        if (!chatId) return

        const ws = new WebSocket(`${WS_URL}/ws?chatId=${chatId}`)
        wsRef.current = ws

        ws.onopen = () => {
            setIsConnected(true)
            setWsError(null)
            reconnectAttemptsRef.current = 0
        }

        ws.onmessage = (event) => {
            try {
                const msg: Message = JSON.parse(event.data)
                // Добавляем новое сообщение прямо в кэш React Query — единый источник правды
                queryClient.setQueryData<Message[]>(queryKey, (prev = []) => {
                    if (prev.some((m) => m.id === msg.id)) return prev
                    return [...prev, msg]
                })
            } catch {
                console.error("[useChat] parse error:", event.data)
            }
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
        // queryClient и queryKey стабильны по ссылке между рендерами для одного chatId, безопасно не включать
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatId])

    useEffect(() => {
        connect()
        return () => {
            reconnectTimeoutRef.current && clearTimeout(reconnectTimeoutRef.current)
            wsRef.current?.close(1000, "component unmount")
        }
    }, [connect])

    const sendMessage = useCallback(
        (content: string) => {
            if (!content.trim()) return

            if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
                setWsError("Нет соединения, попробуй позже")
                return
            }

            wsRef.current.send(
                JSON.stringify({
                    chatId,
                    senderId,
                    content: content.trim(),
                    type: "text",
                })
            )
        },
        [chatId, senderId]
    )

    const error =
        wsError ??
        (queryError instanceof ChatFetchError && queryError.status === 401
            ? "Сессия истекла"
            : queryError
                ? "Не удалось загрузить сообщения"
                : null)

    return { messages, sendMessage, isConnected, isLoading, error }
}