import { apiFetch } from "@/lib/api/http/http"

export async function logout(): Promise<void> {
    await apiFetch<null>("/logout", { method: "POST" })
}
