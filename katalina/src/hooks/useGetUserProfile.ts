"use client";

import { getMe } from "@/lib/api/getMe/getMe";
import { getUserProfile } from "@/lib/api/getUserProfile/getUserProfile";
import { ProfileFetchError } from "@/lib/classes/classes";
import { useUserStore } from "@/store/user.store";
import { useQuery } from "@tanstack/react-query";

// Общая форма профиля для чужого (публичного) и своего профиля.
// Публичный профиль (/users/{id}) не содержит email/phone/birthday —
// поэтому они опциональны здесь.
export interface IUserProfile {
    id: string;
    username: string;
    email?: string;
    phone?: string | null;
    birthday?: string | null;
    bio: string | null;
    avatarUrl: string | null;
    status: string;
    isOnline: boolean;
    firstName: string | null;
    lastName: string | null;
    lastSeenAt: string | null;
}

export const useGetUserProfile = (userId?: string) => {
    const meId = useUserStore((s) => s.me?.id);
    const hasHydrated = useUserStore((s) => s.hasHydrated);

    const isMe = Boolean(meId) && meId === userId;

    const query = useQuery({
        queryKey: ["profile", userId, isMe],
        queryFn: () => (isMe ? getMe() : getUserProfile(userId as string)),
        enabled: Boolean(userId) && hasHydrated,
        staleTime: 60 * 1000,
        retry: (failureCount, error) => {
            if (error instanceof ProfileFetchError && (error.status === 404 || error.status === 401)) {
                return false;
            }
            return failureCount < 2;
        },
    });

    return {
        profile: query.data ?? null,
        isMe,
        isLoading: query.isLoading || !hasHydrated,
        isError: query.isError,
        error: query.error instanceof Error ? query.error.message : null,
        refetch: query.refetch,
    };
};