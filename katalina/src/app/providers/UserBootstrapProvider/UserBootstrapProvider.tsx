"use client";

import { useEffect } from "react";
import { useUserStore } from "@/store/user.store";
import { getMe } from "@/lib/api/getMe/getMe";

export function UserBootstrap({ children }: { children: React.ReactNode }) {
    const hasHydrated = useUserStore((s) => s.hasHydrated);
    const setMe = useUserStore((s) => s.setMe);
    const setMeLoading = useUserStore((s) => s.setMeLoading);
    const logout = useUserStore((s) => s.logout);

    useEffect(() => {
        if (!hasHydrated) return; // ждём, пока zustand-persist восстановит кэш

        setMeLoading(true);
        getMe()
            .then((res) => setMe(res))
            .catch(() => {
                logout(); // токен протух/невалиден — чистим кэш
            })
            .finally(() => setMeLoading(false));
    }, [hasHydrated]);

    return <>{children}</>;
}