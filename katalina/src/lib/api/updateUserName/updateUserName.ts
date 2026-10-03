import { apiFetch } from "../http/http"

export const updateUsername = async (username: string): Promise<void> => {
    await apiFetch<void>(`/users/me/username`, {
        method: "PATCH",
        body: JSON.stringify({ username }),
    })
}