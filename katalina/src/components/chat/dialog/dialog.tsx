"use client";

import { useChat } from "@/hooks/useChat";
import { useChatInfo } from "@/hooks/useChatInfo";
import { useUserStore } from "@/store/user.store";
import Loader from "@/ui/loader/loader";
import SendIcon from "@/ui/icons/sendIcon";
import { ChevronLeft, Phone, Video, MoreVertical, Plus, Smile, Mic } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface IDialog {
    chatId: string;
}

const INPUT_BAR_HEIGHT = 72; // px, используем в стиле и для padding-bottom основного контейнера

const Dialog = ({ chatId }: IDialog) => {
    const router = useRouter();
    const me = useUserStore((s) => s.me);

    const [inputValue, setInputValue] = useState("");
    const { messages = [], sendMessage, isLoading, error, companionOnline } = useChat({
        chatId,
        senderId: me?.id,
    });

    const { data: chatInfo, isLoading: isChatInfoLoading } = useChatInfo(chatId);

    // приоритет — живой presence из WS, пока его нет — статус, пришедший вместе с чатом
    const isOnline = companionOnline ?? chatInfo?.online ?? false;

    const messagesRef = useRef<HTMLDivElement | null>(null);

    // автоскролл вниз при изменении сообщений
    useEffect(() => {
        const el = messagesRef.current;
        if (!el) return;
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, [messages.length]);

    const handleSendMessage = () => {
        const text = inputValue.trim();
        if (!text) return;
        const sent = sendMessage(text);
        if (sent) setInputValue("");
    };

    const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className="flex w-screen flex-col h-screen bg-bg">
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border px-3 py-3">
                <button
                    onClick={() => {
                        if (window.history.length > 2) {
                            router.back();
                        } else {
                            router.push("/");
                        }
                    }}
                    aria-label="Назад"
                >
                    <ChevronLeft size={22} className="text-text-muted shrink-0" />
                </button>

                <div className="w-9 h-9 rounded-full bg-surface-2 shrink-0 overflow-hidden flex items-center justify-center">
                    {chatInfo?.avatarUrl ? (
                        <img src={chatInfo.avatarUrl} alt={chatInfo.name} className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-xs text-text-muted">{chatInfo?.name?.charAt(0).toUpperCase()}</span>
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                        {isChatInfoLoading ? "..." : chatInfo?.name ?? "Собеседник"}
                    </p>
                    <p className={`text-xs ${isOnline ? "text-online" : "text-text-muted"}`}>
                        {isOnline ? "Online" : "Offline"}
                    </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                    <button aria-label="Позвонить" className="text-text-muted"><Phone size={18} /></button>
                    <button aria-label="Видео" className="text-text-muted"><Video size={18} /></button>
                    <button aria-label="Ещё" className="text-text-muted"><MoreVertical size={18} /></button>
                </div>
            </div>

            {/* Messages */}
            <div
                ref={messagesRef}
                className="flex-1 overflow-y-auto py-4 px-4 flex flex-col gap-3"
                style={{ paddingBottom: `calc(${INPUT_BAR_HEIGHT}px + env(safe-area-inset-bottom) + 16px)` }}
            >
                {isLoading ? (
                    <Loader label="Загружаем переписку..." />
                ) : (
                    <>
                        {messages.length > 0 && (
                            <div className="flex justify-center">
                                <span className="text-[10px] tracking-wide text-text-muted bg-surface-2 px-3 py-1 rounded-full">
                                    TODAY
                                </span>
                            </div>
                        )}

                        {messages.length === 0 ? (
                            <div className="flex flex-1 items-center justify-center">
                                <p className="text-text-muted text-sm">Сообщений пока нет — напишите первым</p>
                            </div>
                        ) : (
                            messages.map((message) => {
                                const isMe = message.senderId === me?.id;
                                return (
                                    <div
                                        key={message.id}
                                        className={`flex flex-col max-w-[78%] ${isMe ? "self-end items-end" : "self-start items-start"}`}
                                    >
                                        <div
                                            className={`px-4 py-2.5 text-sm leading-snug rounded-bubble transition-opacity ${isMe ? "bg-primary text-white rounded-br-md" : "bg-surface-2 text-text rounded-bl-md"} ${message.pending ? "opacity-60" : ""}`}
                                        >
                                            {message.content}
                                        </div>
                                        <span className="text-[10px] text-text-muted mt-1">
                                            {message.createdAt
                                                ? new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                                                : ""}
                                            {message.pending && " · отправка..."}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </>
                )}
            </div>

            {error && (
                <div className="fixed left-0 right-0 bottom-22 flex justify-center z-30 px-3">
                    <span className="text-xs text-red-400 bg-surface-2 px-3 py-1.5 rounded-full">{error}</span>
                </div>
            )}

            {/* Fixed Input bar */}
            <div
                className="max-w-fit fixed left-0 right-0 bottom-0 flex items-center z-40"
                style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            >
                <div className="flex justify-center">
                    <div className="w-full px-3" style={{ maxWidth: 980 }}>
                        <div className="flex items-center gap-1" style={{ height: INPUT_BAR_HEIGHT }}>
                            <button
                                type="button"
                                className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0"
                                aria-label="Добавить"
                            >
                                <Plus size={18} className="text-text-muted" />
                            </button>

                            <div className="flex items-center gap-3 flex-1 bg-transparent rounded-full px-0 py-2">
                                <div className="flex items-center gap-3 flex-1 bg-surface-2 rounded-full px-3 py-2 w-full">
                                    <input
                                        type="text"
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Message..."
                                        aria-label="Сообщение"
                                        className="w-full bg-transparent text-sm text-text placeholder:text-text-muted outline-none resize-none"
                                    />
                                    <button type="button" className="p-1 rounded-full hover:bg-white/5" aria-label="Emoji">
                                        <Smile size={18} className="text-text-muted" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 ml-1">
                                <button
                                    type="button"
                                    className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0"
                                    aria-label="Голосовое сообщение"
                                >
                                    <Mic size={18} className="text-primary" />
                                </button>

                                <button
                                    type="button"
                                    onClick={handleSendMessage}
                                    className="w-10 h-10 rounded-full bg-linear-to-br from-[#7c3aed] to-[#4f46e5] flex items-center justify-center text-white shrink-0"
                                    aria-label="Отправить сообщение"
                                >
                                    <SendIcon />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dialog;
