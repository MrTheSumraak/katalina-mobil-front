import { GetChatsResponse } from "@/lib/types.ts/responseType";

export const mockChats: GetChatsResponse = [
    {
        id: "chat-1",
        type: "direct",
        createdAt: "2024-01-01T12:00:00Z",
        companionId: "user-101",
        name: "Алексей Смирнов",
        avatarUrl: "https://example.com/avatars/alexey.png",
        online: true,
        lastMessage: {
            content: "Бро, ты тут?",
            senderId: "user-101",
            sentAt: "2024-01-01T12:05:00Z"
        },
        unreadCount: 2
    },
    {
        id: "chat-2",
        type: "direct",
        createdAt: "2024-02-10T09:30:00Z",
        companionId: "user-202",
        name: "Мария Иванова",
        avatarUrl: null,
        online: false,
        lastMessage: {
            content: "Окей, договорились!",
            senderId: "user-202",
            sentAt: "2024-02-10T09:45:00Z"
        },
        unreadCount: 0
    },
    {
        id: "chat-3",
        type: "direct",
        createdAt: "2024-03-05T18:20:00Z",
        companionId: "user-303",
        name: "Дмитрий Ковалев",
        avatarUrl: "https://example.com/avatars/dmitry.png",
        online: true,
        lastMessage: {
            content: null,
            senderId: null,
            sentAt: null
        },
        unreadCount: 0
    },
    {
        id: "chat-4",
        type: "direct",
        createdAt: "2024-04-12T14:00:00Z",
        companionId: "user-404",
        name: "Сергей Петров",
        avatarUrl: null,
        online: false,
        lastMessage: {
            content: "Скинь файл, как будет время",
            senderId: "user-404",
            sentAt: "2024-04-12T14:10:00Z"
        },
        unreadCount: 1
    },
    {
        id: "chat-5",
        type: "direct",
        createdAt: "2024-05-20T07:50:00Z",
        companionId: "user-505",
        name: "Анна Кузнецова",
        avatarUrl: "https://example.com/avatars/anna.png",
        online: true,
        lastMessage: {
            content: "Спасибо!",
            senderId: "user-505",
            sentAt: "2024-05-20T07:55:00Z"
        },
        unreadCount: 0
    }
];
