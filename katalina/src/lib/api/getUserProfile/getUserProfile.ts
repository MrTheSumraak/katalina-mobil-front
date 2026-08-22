import { IUserProfile } from "@/hooks/useGetUserProfile";
import { ProfileFetchError } from "@/lib/classes/classes";

export async function getUserProfile(id: string): Promise<IUserProfile> {
    const res = await fetch(`/api/user/${encodeURIComponent(id)}`, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
    });

    if (!res.ok) {
        let message = `Ошибка ${res.status}`;
        try {
            const json = await res.json();
            message = json?.message ?? json?.error ?? message;
        } catch {
            // тело не JSON — оставляем дефолтное сообщение
        }
        throw new ProfileFetchError(message, res.status);
    }

    const json = await res.json();
    const raw = json?.data && typeof json.data === "object" ? json.data : json;

    if (!raw?.id) {
        throw new ProfileFetchError("Profile not found", 404);
    }

    return {
        id: raw.id,
        username: raw.username ?? raw.userName ?? "",
        email: raw.email ?? "",
        avatarUrl: raw.avatar_url ?? raw.avatarUrl ?? null,
        status: raw.status ?? "offline",
        firstName: raw.first_name ?? raw.firstName ?? null,
        lastName: raw.last_name ?? raw.lastName ?? null,
    };
}