"use client"

import BottomNav from "@/components/bottomNav/bottomNav";
import { useUserStore } from "@/store/user.store";

export default function ChatLayout({ children }: { children: React.ReactNode }) {
    const { me } = useUserStore()
    const meId = me?.id
    return (
        <div className="flex flex-col flex-1 min-h-0 h-full">
            <main className="flex-1 min-h-0 overflow-hidden">{children}</main>
            <BottomNav id={meId} />
        </div>
    );
}