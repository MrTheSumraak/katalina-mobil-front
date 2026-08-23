type TStatus = 'online' | 'offline'

export type TUser = {
    id: string;
    username: string;
    email: string;
    phone: string | null;
    birthday: string | null;
    bio: string | null;

    avatarUrl: string | null;

    status: TStatus;
    isOnline: boolean;

    firstName: string | null;
    lastName: string | null;

    lastSeenAt: string | null;
    createdAt: string;
    updatedAt: string;
}
