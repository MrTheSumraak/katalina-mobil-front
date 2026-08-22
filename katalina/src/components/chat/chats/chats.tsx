"use client"

import { Search } from "lucide-react";
import DialogList from "../dialogList/dialogList";
import { useGetChats } from "@/hooks/useGetChats";

const Chats = () => {
    const { data, error } = useGetChats()

    return (
        <div className="flex flex-col w-full h-full">
            {/* Header */}
            <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
                <h1 className="text-xl font-semibold text-primary">Katalina</h1>
                <Search size={20} className="text-text-muted" />
            </div>

            {/* Search bar */}
            <div className="px-4 pb-3 shrink-0">
                <div className="bg-surface-2 rounded-xl px-3 py-2 text-sm text-text-muted">
                    Search conversations...
                </div>
            </div>

            {/* Content — flex-1 для растяжения, overflow-y-auto если нужен скролл */}
            <div className="flex-1 overflow-y-auto w-full">
                {!data || data.length === 0 ? (
                    <div className="flex items-center justify-center w-full h-full">
                        <p className="text-text-muted">Нет чатов</p>
                    </div>
                ) : (
                    <DialogList dialogs={data} />
                )}
            </div>
        </div>
    );
}

export default Chats