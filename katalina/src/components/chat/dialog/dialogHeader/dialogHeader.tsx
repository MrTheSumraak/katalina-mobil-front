"use client"

import { useChatInfo } from "@/hooks/useChatInfo";
import { ChevronLeft, Phone, Video, MoreVertical } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface IDialogHeader {
    chatId: string
    companionOnline: boolean | null
}

const DialogHeader = ({ chatId, companionOnline, companionId }: IDialogHeader & { companionId: string | null }) => {
    const router = useRouter();
    const { data: chatInfo, isLoading: isChatInfoLoading } = useChatInfo(chatId);

    // приоритет — живой presence из WS, пока его нет — статус, пришедший вместе с чатом
    const isOnline = companionOnline ?? chatInfo?.online ?? false;
    return (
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

            <Link href={`/profile/${companionId ?? ""}`} className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 rounded-full bg-surface-2 shrink-0 overflow-hidden flex items-center justify-center">
                    {chatInfo?.avatarUrl ? (
                        <img src={chatInfo.avatarUrl} alt={chatInfo.name} className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-xs text-text-muted">{chatInfo?.name?.charAt(0).toUpperCase()}</span>
                    )}
                </div>

                {/* TODO: сделать заход в профиль, добавить на беке id собеседника */}
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                        {isChatInfoLoading ? "..." : chatInfo?.name ?? "Собеседник"}
                    </p>
                    <p className={`text-xs ${isOnline ? "text-online" : "text-text-muted"}`}>
                        {isOnline ? "Online" : "Offline"}
                    </p>
                </div>
            </Link>

            <div className="flex items-center gap-4 shrink-0">
                <button aria-label="Позвонить" className="text-text-muted"><Phone size={18} /></button>
                <button aria-label="Видео" className="text-text-muted"><Video size={18} /></button>
                <button aria-label="Ещё" className="text-text-muted"><MoreVertical size={18} /></button>
            </div>
        </div>
    )
}

export default DialogHeader