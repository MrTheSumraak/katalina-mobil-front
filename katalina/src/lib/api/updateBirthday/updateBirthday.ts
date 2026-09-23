import { apiFetch } from "../http/http"

export const updateBirthday = async (birthday: string): Promise<{ birthday: string | null }> => {
    return apiFetch<{ birthday: string | null }>(`/users/me/birthday`, {
        method: "PATCH",
        body: JSON.stringify({ birthday }),
    })
}