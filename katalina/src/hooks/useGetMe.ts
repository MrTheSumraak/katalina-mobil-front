"use client";

import { getMe } from "@/lib/api/getMe/getMe";
import { useQuery } from "@tanstack/react-query";

export function useGetMe(enabled = true) {
    const query = useQuery({
        queryKey: ["profile", "me"],
        queryFn: getMe,
        retry: (failureCount, error) => {
            if (error instanceof Error && /40\d/.test(error.message)) return false;
            return failureCount < 2;
        },
        enabled,
    });

    return {
        profile: query.data,
        isLoading: query.isLoading,
        isError: query.isError,
        error: query.error instanceof Error ? query.error.message : null,
        refetch: query.refetch,
    };
}