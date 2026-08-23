import { apiFetch } from "@/lib/api/http/http"

type TRegisterData = {
    firstName: string
    lastName: string
    userName: string
    email: string
    password: string
}

export const register = async (data: TRegisterData) => {
    return apiFetch<unknown>("/register", {
        method: "POST",
        body: JSON.stringify(data),
    })
}
