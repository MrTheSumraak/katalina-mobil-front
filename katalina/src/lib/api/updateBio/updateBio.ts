import { apiFetch } from "../http/http"

export const updateBio = async (bio: string): Promise<void> => {
    await apiFetch<void>(`/users/me/bio`, {
        method: "PATCH",
        body: JSON.stringify({ bio }),
    })
}