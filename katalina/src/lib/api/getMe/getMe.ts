import { TUser } from "@/lib/types.ts/userType"
import { apiFetch } from "@/lib/api/http/http"

export const getMe = async (): Promise<TUser> => {
    return apiFetch<TUser>("/users/me")
}
