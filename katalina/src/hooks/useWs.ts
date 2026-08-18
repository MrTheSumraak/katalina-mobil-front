import { useEffect, useRef, useState, useCallback } from "react";

interface Message {
    id: string;
    chatId: string;
    senderId: string;
    content: string;
    type: string;
}

interface UseChatOptions {
    chatId: string;
    senderId: string | undefined;
}

interface UseChatReturn {
    messages: Message[];
    sendMessage: (content: string, type?: string) => void;
    isConnected: boolean;
    isLoading: boolean;
    error: string | null;
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8081";
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8081";

const MAX_RECONNECT_ATTEMPTS = 5;

export function useChat({ chatId, senderId }: UseChatOptions): UseChatReturn {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const reconnectAttemptsRef = useRef(0);

    // Загружаем историю — кука access_token летит автоматически
    useEffect(() => {
        if (!chatId) return;

        const fetchMessages = async () => {
            try {
                const res = await fetch(`${API_URL}/messages?chatId=${chatId}`, {
                    credentials: "include",
                });

                if (res.status === 401) throw new Error("unauthorized");
                if (!res.ok) throw new Error(`HTTP ${res.status}`);

                const data: Message[] = await res.json();
                setMessages(data ?? []);
            } catch (err) {
                const msg = err instanceof Error && err.message === "unauthorized"
                    ? "Сессия истекла, войдите снова"
                    : "Не удалось загрузить сообщения";
                setError(msg);
                console.error("[useChat] fetchMessages error:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchMessages();

        console.log('messages: ', messages)
    }, [chatId]);

    // WS — браузер автоматически шлёт куки при открытии соединения
    const connect = useCallback(() => {
        if (!chatId) return;

        const ws = new WebSocket(`${WS_URL}/ws?chatId=${chatId}`);
        wsRef.current = ws;

        ws.onopen = () => {
            setIsConnected(true);
            setError(null);
            reconnectAttemptsRef.current = 0;
            console.log("[useChat] connected, chatId:", chatId);
        };

        ws.onmessage = (event) => {
            try {
                const msg: Message = JSON.parse(event.data);
                setMessages((prev) => {
                    // Дедупликация — сервер рассылает всем включая отправителя
                    if (prev.some((m) => m.id === msg.id)) return prev;
                    return [...prev, msg];
                });
            } catch {
                console.error("[useChat] failed to parse message:", event.data);
            }
        };

        ws.onclose = (event) => {
            setIsConnected(false);
            console.log("[useChat] closed:", event.code, event.reason);

            // 1000 = нормальное закрытие (unmount), не реконнектим
            if (event.code !== 1000 && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
                const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, 15000);
                reconnectAttemptsRef.current += 1;
                console.log(`[useChat] reconnect in ${delay}ms (attempt ${reconnectAttemptsRef.current})`);
                reconnectTimeoutRef.current = setTimeout(connect, delay);
            }
        };

        ws.onerror = () => {
            setError("Ошибка соединения");
        };
    }, [chatId]);

    useEffect(() => {
        connect();
        return () => {
            reconnectTimeoutRef.current && clearTimeout(reconnectTimeoutRef.current);
            wsRef.current?.close(1000, "unmount");
        };
    }, [connect]);

    const sendMessage = useCallback(
        (content: string, type = "text") => {
            const ws = wsRef.current;
            if (!ws || ws.readyState !== WebSocket.OPEN) {
                setError("Нет соединения");
                return;
            }

            ws.send(
                JSON.stringify({ chatId, senderId, content, type })
            );
        },
        [chatId, senderId]
    );

    return { messages, sendMessage, isConnected, isLoading, error };
}