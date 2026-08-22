import { TUser } from "@/lib/types.ts/userType";

export const login = async (email: string, password: string): Promise<TUser | null> => {
    const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.error ?? "Неверный email или пароль");
    }

    return json.data ?? null;
};