"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchMessages } from "@/lib/api/getMessages/getMessages"
import { markChatAsRead } from "@/lib/api/markChatRead/markChatRead"
import { uploadAttachment } from "@/lib/api/uploadAttachment/uploadAttachment"
import { ChatFetchError } from "@/lib/classes/classes"
import { GetChatsResponse } from "@/lib/types.ts/responseType"

export interface Message {
    id: string
    chatId: string
    senderId: string
    content: string
    type: string
    createdAt?: string
    pending?: boolean // локальный флаг для оптимистичной отправки

    // Вложение — заполнено только когда type !== "text". attachmentUrl
    // приходит с сервера уже абсолютным URL (см. resolveAttachmentURL на
    // бэке), localPreviewUrl — временный blob: URL ТОЛЬКО на клиенте, пока
    // файл ещё грузится и настоящего attachmentUrl с сервера ещё нет;
    // на сервер никогда не уходит и не сохраняется.
    attachmentUrl?: string
    attachmentName?: string
    attachmentSize?: number
    attachmentMime?: string
    localPreviewUrl?: string

    // true — собеседник прочитал это сообщение. У свежесозданных
    // (optimistic) сообщений всегда false, пока не придёт либо сама
    // замена с сервера, либо отдельное событие "read" ниже.
    read?: boolean
}

interface PresenceEvent {
    event: "presence"
    userId: string
    isOnline: boolean
    lastSeenAt?: string
}

interface ReadEvent {
    event: "read"
    chatId: string
    readerId: string
    readAt: string
}

interface UseChatOptions {
    chatId: string
    senderId: string | undefined
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://192.168.0.3:8081"

function isPresenceEvent(data: unknown): data is PresenceEvent {
    return typeof data === "object" && data !== null && (data as any).event === "presence"
}

function isReadEvent(data: unknown): data is ReadEvent {
    return typeof data === "object" && data !== null && (data as any).event === "read"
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
        if (chatId) {
            // БАГ РАНЬШЕ: markChatAsRead успешно обновлял last_read_at на
            // бэке, но кэш списка чатов (["chats"]) никто не трогал — счётчик
            // непрочитанных в списке оставался старым до жёсткой
            // перезагрузки страницы (пересоздающей запрос с нуля).
            markChatAsRead(chatId).then(() => {
                queryClient.setQueryData<GetChatsResponse>(["chats"], (prev) =>
                    prev?.map((chat) => (chat.id === chatId ? { ...chat, unreadCount: 0 } : chat))
                )
            })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatId])

    const [isConnected, setIsConnected] = useState(false)
    const [wsError, setWsError] = useState<string | null>(null)
    const [attachmentError, setAttachmentError] = useState<string | null>(null)
    const [companionOnline, setCompanionOnline] = useState<boolean | null>(null)
    const [companionLastSeenAt, setCompanionLastSeenAt] = useState<string | null>(null)

    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const reconnectAttemptsRef = useRef(0)
    // БАГ: в dev (React StrictMode) эффект монтируется дважды подряд
    // (mount → cleanup → mount). close() на сокете, который ещё не успел
    // завершить handshake, не всегда репортит code 1000 — браузер может
    // отдать 1006 ("abnormal closure"). Реконнект-логика ниже реагировала
    // на любой код, кроме 1000, и переоткрывала лишний сокет поверх уже
    // живого от второго монтирования — оба слушали одни и те же события.
    // Здесь баг не был заметен визуально (сообщения дедуплицируются по
    // id чуть ниже), но лишнее соединение всё равно висело и ело ресурсы;
    // в useChatListSocket та же гонка проявлялась уже заметно — там
    // счётчик непрочитанных ничем не дедуплицировался и рос вдвое.
    const isCancelledRef = useRef(false)

    const connect = useCallback(() => {
        if (!chatId || isCancelledRef.current) return

        const ws = new WebSocket(`${WS_URL}/ws?chatId=${chatId}`)
        wsRef.current = ws

        ws.onopen = () => {
            setIsConnected(true)
            setWsError(null)
            reconnectAttemptsRef.current = 0
        }

        ws.onmessage = (event) => {
            if (isCancelledRef.current) return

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

            if (isReadEvent(data)) {
                // broadcastToChat на бэке шлёт событие ВСЕМ участникам
                // чата, включая самого читателя (это нормально для его
                // же других вкладок/устройств) — но если это Я только что
                // прочитал чужие сообщения, НЕ нужно помечать прочитанными
                // СВОИ, иначе при каждом открытии чата свои же сообщения
                // ошибочно залипали бы в "прочитано" независимо от того,
                // видел их собеседник или нет.
                if (data.readerId === senderId) return

                const readAtMs = new Date(data.readAt).getTime()
                queryClient.setQueryData<Message[]>(queryKey, (prev = []) =>
                    prev.map((m) =>
                        m.senderId === senderId && !m.read && new Date(m.createdAt ?? 0).getTime() <= readAtMs
                            ? { ...m, read: true }
                            : m
                    )
                )
                return
            }

            const msg = data as Message
            queryClient.setQueryData<Message[]>(queryKey, (prev = []) => {
                if (prev.some((m) => m.id === msg.id)) return prev

                // Заменяем свой же оптимистичный (pending) дубль реальным
                // сообщением. Для вложений матчим по attachmentName + type —
                // content (подпись) может быть пустым и одинаковым сразу у
                // нескольких отправленных подряд фото, одного content
                // недостаточно, чтобы отличить их друг от друга.
                const optimisticIdx = prev.findIndex((m) => {
                    if (!m.pending || m.senderId !== msg.senderId) return false
                    if (msg.attachmentUrl) {
                        return m.attachmentName === msg.attachmentName && m.type === msg.type
                    }
                    return m.content === msg.content
                })

                if (optimisticIdx !== -1) {
                    const old = prev[optimisticIdx]
                    if (old.localPreviewUrl) URL.revokeObjectURL(old.localPreviewUrl)
                    const next = [...prev]
                    next[optimisticIdx] = msg
                    return next
                }

                return [...prev, msg]
            })
        }

        ws.onclose = (event) => {
            if (isCancelledRef.current) return
            setIsConnected(false)
            if (event.code !== 1000 && reconnectAttemptsRef.current < 5) {
                const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, 10000)
                reconnectAttemptsRef.current += 1
                reconnectTimeoutRef.current = setTimeout(connect, delay)
            }
        }

        ws.onerror = () => {
            if (isCancelledRef.current) return
            setWsError("Ошибка соединения с сервером")
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatId, senderId])

    useEffect(() => {
        isCancelledRef.current = false
        connect()
        return () => {
            isCancelledRef.current = true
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
                setWsError("Нет соединения, попробуй позже")
                return false
            }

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

    // Грузит файл на бэк (POST /messages/attachments), затем шлёт готовое
    // сообщение через уже открытый /ws — две сети по разным причинам:
    // WS не умеет принимать multipart, а отдельный REST-эндпоинт "создать
    // сообщение с вложением" дублировал бы saveMessage на бэке.
    const sendOneAttachment = useCallback(
        async (file: File, category: "image" | "video", caption: string) => {
            if (!senderId) {
                setAttachmentError("Не удалось определить пользователя, перезайдите")
                return
            }
            if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
                setAttachmentError("Нет соединения, попробуй позже")
                return
            }

            const tempId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2)}`
            const localPreviewUrl = URL.createObjectURL(file)

            const optimistic: Message = {
                id: tempId,
                chatId,
                senderId,
                content: caption,
                type: category,
                createdAt: new Date().toISOString(),
                pending: true,
                attachmentName: file.name,
                localPreviewUrl,
            }
            queryClient.setQueryData<Message[]>(queryKey, (prev = []) => [...prev, optimistic])

            try {
                const uploaded = await uploadAttachment(chatId, file)
                wsRef.current?.send(
                    JSON.stringify({
                        chatId,
                        senderId,
                        content: caption,
                        type: uploaded.attachmentType,
                        attachmentUrl: uploaded.attachmentUrl,
                        attachmentName: uploaded.attachmentName,
                        attachmentSize: uploaded.attachmentSize,
                        attachmentMime: uploaded.attachmentMime,
                    })
                )
                // tempId остаётся в списке с pending:true — реальное сообщение
                // придёт по WS и заменит его (матчинг см. в ws.onmessage выше).
            } catch (err) {
                setAttachmentError(
                    err instanceof ChatFetchError ? err.message : "Не удалось загрузить файл"
                )
                queryClient.setQueryData<Message[]>(queryKey, (prev = []) =>
                    prev.filter((m) => m.id !== tempId)
                )
                URL.revokeObjectURL(localPreviewUrl)
            }
        },
        [chatId, senderId, queryClient, queryKey]
    )

    // Несколько файлов за раз (выбрал пачкой в пикере) — подпись достаётся
    // только первому, остальные уходят без текста, как в большинстве
    // мессенджеров.
    const sendAttachments = useCallback(
        (files: { file: File; category: "image" | "video" }[], caption: string) => {
            setAttachmentError(null)
            files.forEach(({ file, category }, i) => {
                sendOneAttachment(file, category, i === 0 ? caption : "")
            })
        },
        [sendOneAttachment]
    )

    const error =
        wsError ??
        attachmentError ??
        (queryError instanceof ChatFetchError && queryError.status === 401
            ? "Сессия истекла"
            : queryError
                ? "Не удалось загрузить сообщения"
                : null)

    return {
        messages,
        sendMessage,
        sendAttachments,
        isConnected,
        isLoading,
        error,
        companionOnline,
        companionLastSeenAt,
    }
}