"use client"

import BottomNav from "@/components/bottomNav/bottomNav";

export default function ChatLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex flex-col flex-1 min-h-0">
            <main className="flex-1">{children}</main>
            <BottomNav />
        </div>
    );
}