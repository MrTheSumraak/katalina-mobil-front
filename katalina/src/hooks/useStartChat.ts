"use client";

import { createChat } from "@/lib/api/getChats/getChats";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

export function useStartChat() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (userId: string) => createChat(userId),
        onSuccess: ({ id }) => {
            // список чатов мог измениться (появился новый) — сбросим кэш
            queryClient.invalidateQueries({ queryKey: ["chats"] });
            router.push(`/chat/${id}`);
        },
    });

    return {
        startChat: mutation.mutate,
        isStarting: mutation.isPending,
    };
}
