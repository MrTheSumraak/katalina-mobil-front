import { TUser } from "@/lib/types.ts/userType";

export const getMe = async (): Promise<TUser> => {
    const res = await fetch("/api/user/me", { credentials: "include" });
    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.error ?? json.message ?? "Не удалось загрузить профиль");
    }

    return json.data;
};