import { IUserProfile } from "@/hooks/useGetUserProfile"
import { apiFetch } from "@/lib/api/http/http"

export async function getUserProfile(id: string): Promise<IUserProfile> {
    return apiFetch<IUserProfile>(`/users/${encodeURIComponent(id)}`)
}
