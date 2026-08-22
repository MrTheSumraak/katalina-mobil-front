export type SearchUser = {
    id: string;
    username: string;
    email: string;
    avatarUrl: string | null;
    status: string;
    firstName: string | null;
    lastName: string | null;
}

export async function searchUsers(query: string): Promise<SearchUser[]> {
    const res = await fetch(`/api/user/search?q=${encodeURIComponent(query)}`, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
    });

    if (!res.ok) {
        let message = `Ошибка ${res.status}`;
        try {
            const json = await res.json();
            message = json?.message ?? json?.error ?? message;
        } catch { }
        throw new Error(message);
    }

    const json = await res.json();
    if (Array.isArray(json)) return json;
    if (Array.isArray(json?.data)) return json.data;
    if (Array.isArray(json?.users)) return json.users;
    return [];
}