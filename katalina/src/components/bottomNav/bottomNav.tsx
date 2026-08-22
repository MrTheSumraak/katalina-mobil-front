"use client";

import { MessageCircle, Search, Camera, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
    { href: "/", icon: MessageCircle, label: "Чаты" },
    { href: "/search", icon: Search, label: "Поиск" },
    { href: "/stories", icon: Camera, label: "Истории" },
    { href: "/profile", icon: User, label: "Профиль" },
];

interface IBottomNav {
    id?: string
}

export default function BottomNav({id}: IBottomNav) {
    const pathname = usePathname();
    const isChatDialog = pathname !== "/";

    // if (isChatDialog) return null;

    return (
        <nav
            className="flex justify-around items-center border-t border-border bg-surface py-3 shrink-0"
            style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
        >
            {items.map(({ href, icon: Icon, label }) => {
                const active = pathname === href;
                return (
                    <Link key={`${href}/${id}`} href={`${href}/${id}`} className="flex flex-col items-center gap-1">
                        <Icon
                            size={22}
                            strokeWidth={2}
                            className={active ? "text-primary" : "text-text-muted"}
                        />
                    </Link>
                );
            })}
        </nav>
    );
}