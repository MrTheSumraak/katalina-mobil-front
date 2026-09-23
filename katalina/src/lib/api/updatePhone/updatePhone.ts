import { apiFetch } from "../http/http"

export const updatePhone = async (phone: string): Promise<{ phone: string | null }> => {
    return apiFetch<{ phone: string | null }>(`/users/me/phone`, {
        method: "PATCH",
        body: JSON.stringify({ phone }),
    })
}