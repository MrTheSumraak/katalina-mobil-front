import { TUser } from "@/lib/types.ts/userType"
import { apiFetch } from "@/lib/api/http/http"

export const login = async (email: string, password: string): Promise<TUser | null> => {
    return apiFetch<TUser | null>("/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
    })
}
