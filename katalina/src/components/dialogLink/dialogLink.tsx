'use client'

import Link from "next/link"
import { GetChatsResponseItem } from "@/lib/types.ts/responseType"
import { useUserStore } from "@/store/user.store";
import { useEffect } from "react";
import { formatDialogTimestamp } from "@/lib/helpers/formatDialogTimestamp/formatDialogTimestamp";

interface IDialogLink {
    dialog: GetChatsResponseItem
}

const DialogLink = ({ dialog }: IDialogLink) => {
    const { companionId, avatarUrl, online, name } = dialog;
    const { setActiveCompanionId } = useUserStore();

    const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase();

    useEffect(() => {
        setActiveCompanionId(dialog.id, companionId);
    }, [companionId, dialog.id, setActiveCompanionId]);

    return (
        <Link
            href={`/chat/${dialog.id}`}
            className="flex items-center gap-3 px-4 py-3 active:bg-surface-2 transition-colors"
        >
            <div className="relative">
                {
                    avatarUrl ?
                        <img src={avatarUrl} alt={name} className="w-12 h-12 rounded-full bg-surface-2 flex items-center justify-center text-lg font-bold text-text" />
                        :
                        <div className="w-12 h-12 rounded-full bg-surface-2 flex items-center justify-center text-lg font-bold text-text">{initials}</div>
                }

                {online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-online border-2 border-bg" />
                )}
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex justify-between">
                    <span className="text-sm font-medium truncate">{dialog.name}</span>
                    {/* Было dialog.createdAt — это дата СОЗДАНИЯ чата, а не
                        последнего сообщения, отсюда и странная дата на
                        скрине. В списке диалогов нужно время последнего
                        сообщения. */}
                    <span className="text-xs text-text-muted shrink-0 ml-2">
                        {formatDialogTimestamp(dialog.lastMessage?.sentAt)}
                    </span>
                </div>
                <div className="flex justify-between">
                    <p className="text-xs text-text-muted truncate">{dialog.lastMessage.content}</p>
                    {dialog.unreadCount > 0 && (
                        <span className="bg-primary text-white text-[10px] rounded-full px-1.5 py-0.5 ml-2">
                            {dialog.unreadCount}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    )
}

export default DialogLink