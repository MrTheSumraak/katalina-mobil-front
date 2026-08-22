"use client"

import { getChats } from "@/lib/api/getChats/getChats";
import { useQuery } from "@tanstack/react-query";

export const useGetChats = (activeChatId?: string | null, setActiveChatId?: (id: string) => void, router?: any) => {
    const query = useQuery({
        queryKey: ["chats"],
        queryFn: getChats,
        staleTime: 1000 * 30,
        // // Автооткрываем первый чат после загрузки
        // select: (data) => {
        //     if (data.length > 0 && !activeChatId) {
        //         setActiveChatId(data[0].id);
        //         router.push(`/chats/${data[0].id}?name=${data[0].name}`);
        //     }
        //     return data;
        // },
    });

    return query
}