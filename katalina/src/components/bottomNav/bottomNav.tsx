"use client";

import clsx from "clsx";
import { MessageCircle, Search, Camera, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
    { href: "/", icon: MessageCircle, label: "Чаты", activeFeature: true },
    { href: "/search", icon: Search, label: "Поиск", activeFeature: false },
    { href: "/stories", icon: Camera, label: "Истории", activeFeature: false },
    { href: "/profile", icon: User, label: "Профиль", withId: true, activeFeature: true },
];

interface IBottomNav {
    id?: string;
}

export default function BottomNav({ id }: IBottomNav) {
    const pathname = usePathname();

    const isChatDialog = (() => {
        const [first, second] = pathname.split("/").filter(Boolean);
        return first === "chat" && Boolean(second);
    })();

    if (isChatDialog) return null;

    return (
        <nav
            className="flex justify-around items-center border-t border-border bg-surface py-3 shrink-0"
            style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
        >
            {items.map(({ href, icon: Icon, label, withId, activeFeature: activeFeature }) => {
                const target = withId && id ? `${href}/${id}` : href;
                const active = pathname === target;
                return (
                    <Link key={href} href={activeFeature ? target : "#"} className={`flex flex-col items-center gap-1`}>
                        <Icon size={22} strokeWidth={2} className={clsx("shrink-0", active ? "text-primary" : "text-text-muted", activeFeature ? "" : "opacity-40")} />
                    </Link>
                );
            })}
        </nav>
    );
}