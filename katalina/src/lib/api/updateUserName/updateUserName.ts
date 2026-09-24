import { apiFetch } from "../http/http"

// Пустая строка — явная очистка; omitted (undefined) сюда не отправляй,
// эта ручка не умеет "не трогать", см. handlers/update_contact.go на бэке.
export const updateUsername = async (username: string): Promise<void> => {
    await apiFetch<void>(`/api/user/me/updateUserName`, {
        method: "PATCH",
        body: JSON.stringify({ username }),
    })
}