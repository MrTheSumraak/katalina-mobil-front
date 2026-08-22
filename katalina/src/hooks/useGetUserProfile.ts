"use client";

import { getMe } from "@/lib/api/getMe/getMe";
import { getUserProfile } from "@/lib/api/getUserProfile/getUserProfile";
import { ProfileFetchError } from "@/lib/classes/classes";
import { useUserStore } from "@/store/user.store";
import { useQuery } from "@tanstack/react-query";

export interface IUserProfile {
    id: string;
    username: string;
    email: string;
    avatarUrl: string | null;
    status: string;
    firstName: string | null;
    lastName: string | null;
}

export const useGetUserProfile = (userId?: string) => {
    const meId = useUserStore((s) => s.me?.id);

    if (!meId) {
        getMe().then((res) => {
            return res
        }).catch((e) => {
            throw new Error('Не удалось загрузить профиль')
        })
    }

    const isMe = meId === userId;
    const query = useQuery({
        queryKey: ["profile", isMe ? "me" : userId],
        queryFn: () => (isMe ? getMe() : getUserProfile(userId as string)),
        enabled: Boolean(userId), // не запускать запрос, пока id не пришёл
        staleTime: 60 * 1000,     // профиль не считается устаревшим целую минуту — меньше лишних рефетчей
        retry: (failureCount, error) => {
            // 404/401 — retry бессмысленен, а вот сетевой сбой можно попробовать ещё раз
            if (error instanceof ProfileFetchError && (error.status === 404 || error.status === 401)) {
                return false;
            }
            return failureCount < 2;
        },
    });

    return {
        profile: query.data ?? null,
        isMe,
        isLoading: query.isLoading,
        isError: query.isError,
        error: query.error instanceof Error ? query.error.message : null,
        refetch: query.refetch,
    };
};