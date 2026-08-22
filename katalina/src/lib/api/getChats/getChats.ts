import { GetChatsResponse } from "@/lib/types.ts/responseType";

export const getChats = async (): Promise<GetChatsResponse> => {
    const res = await fetch(`/api/chats`);
    if (!res.ok) throw new Error("Ошибка загрузки чатов");
    const data = await res.json();
    console.log('CHATS: ', data)
    return data.data ?? [];
};