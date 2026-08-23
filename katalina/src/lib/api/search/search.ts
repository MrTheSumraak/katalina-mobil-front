import { apiFetch } from "@/lib/api/http/http"

export type SearchUser = {
    id: string
    username: string
    email: string
    avatarUrl: string | null
    status: string
    firstName: string | null
    lastName: string | null
}

export async function searchUsers(query: string): Promise<SearchUser[]> {
    if (!query.trim()) return []
    return apiFetch<SearchUser[]>(`/users/search?q=${encodeURIComponent(query)}`)
}
