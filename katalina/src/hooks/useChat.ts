"use client"

import { useEffect, useRef, useState, useCallback } from "react"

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

interface UseChatReturn {
    messages: Message[]
    sendMessage: (content: string) => void
    isConnected: boolean
    isLoading: boolean
    error: string | null
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8081"
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8081"

export function useChat({ chatId, senderId }: UseChatOptions): UseChatReturn {
    const [messages, setMessages] = useState<Message[]>([])
    const [isConnected, setIsConnected] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const reconnectAttemptsRef = useRef(0)

    // 1. Загружаем историю при открытии диалога
    useEffect(() => {
        if (!chatId) return

        const fetchMessages = async () => {
            try {
                const res = await fetch(`${API_URL}/messages?chatId=${chatId}`, {
                    credentials: "include",
                })

                if (res.status === 401) {
                    setError("Сессия истекла")
                    return
                }
                if (!res.ok) throw new Error(`HTTP ${res.status}`)

                const data: Message[] = await res.json()
                setMessages(data ?? [])
                setError(null)

                // Сразу помечаем чат прочитанным
                await fetch(`${API_URL}/chats/read?chatId=${chatId}`, {
                    method: "POST",
                    credentials: "include",
                }).catch((err) => console.warn("[useChat] markAsRead failed:", err))
            } catch (err) {
                console.error("[useChat] fetchMessages error:", err)
                setError("Не удалось загрузить сообщения")
            } finally {
                setIsLoading(false)
            }
        }

        fetchMessages()
    }, [chatId])

    // 2. Подключаемся к WS, слушаем новые сообщения
    const connect = useCallback(() => {
        if (!chatId) return

        const ws = new WebSocket(`${WS_URL}/ws?chatId=${chatId}`)
        wsRef.current = ws

        ws.onopen = () => {
            setIsConnected(true)
            setError(null)
            reconnectAttemptsRef.current = 0
            console.log("[useChat] WS connected, chatId:", chatId)
        }

        ws.onmessage = (event) => {
            try {
                const msg: Message = JSON.parse(event.data)
                setMessages((prev) => {
                    // Дедупликация: сервер рассылает всем, включая отправителя
                    const isDuplicate = prev.some((m) => m.id === msg.id)
                    if (isDuplicate) return prev
                    return [...prev, msg]
                })
            } catch (err) {
                console.error("[useChat] parse error:", event.data)
            }
        }

        ws.onclose = (event) => {
            setIsConnected(false)
            console.log("[useChat] WS closed, code:", event.code)

            // Автореконнект (но не если это нормальное закрытие)
            if (event.code !== 1000 && reconnectAttemptsRef.current < 5) {
                const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, 10000)
                reconnectAttemptsRef.current += 1
                console.log(`[useChat] reconnecting in ${delay}ms`)
                reconnectTimeoutRef.current = setTimeout(connect, delay)
            }
        }

        ws.onerror = () => {
            setError("Ошибка соединения с сервером")
        }
    }, [chatId])

    // 3. Открываем/закрываем WS при монтировании/размонтировании
    useEffect(() => {
        connect()
        return () => {
            reconnectTimeoutRef.current && clearTimeout(reconnectTimeoutRef.current)
            wsRef.current?.close(1000, "component unmount")
        }
    }, [connect])

    // 4. Отправляем сообщение
    const sendMessage = useCallback(
        (content: string) => {
            if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
                setError("Нет соединения, попробуй позже")
                return
            }

            if (!content.trim()) return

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

    return { messages, sendMessage, isConnected, isLoading, error }
}