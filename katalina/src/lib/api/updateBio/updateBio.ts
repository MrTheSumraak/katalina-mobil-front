import { apiFetch } from "../http/http"

export const updateBio = async (bio: string): Promise<void> => {
    await apiFetch<void>(`/api/user/me/updateBio`, {
        method: "PATCH",
        body: JSON.stringify({ bio }),
    })
}