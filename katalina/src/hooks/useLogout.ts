"use client";

import { logout } from "@/lib/api/logout";
import { useUserStore } from "@/store/user.store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

export function useLogout() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const storeLogout = useUserStore((s) => s.logout);

    const mutation = useMutation({
        mutationFn: logout,
        onSuccess: () => {
            storeLogout();
            queryClient.clear();
            router.push("/login");
        },
        onError: () => {
            // даже если бэк не ответил — разлогиниваем локально,
            // чтобы юзер не застрял на странице
            storeLogout();
            queryClient.clear();
            router.push("/login");
        },
    });

    return {
        handleLogout: mutation.mutate,
        loading: mutation.isPending,
    };
}
