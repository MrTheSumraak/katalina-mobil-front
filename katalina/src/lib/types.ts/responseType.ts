export type GetChatsResponse = GetChatsResponseItem[];

export type GetChatsResponseItem = {
    id: string;
    type: "direct";
    createdAt: string;
    companionId: string;
    name: string;
    avatarUrl: string | null;
    online: boolean;
    lastMessage: {
        content: string | null;
        senderId: string | null;
        sentAt: string | null;
    };
    unreadCount: number;
};
