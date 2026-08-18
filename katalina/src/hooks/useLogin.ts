import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api/login";

export type TLoginFormData = { email: string; password: string };

const useHandleLogin = (formData: TLoginFormData) => {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [success, setSuccess] = useState<boolean>(false);

    async function handleLogin() {
        setError(null);

        if (!formData.email.trim()) {
            setError("Введите email!");
            return;
        }
        if (!formData.password.trim()) {
            setError("Введите пароль!");
            return;
        }

        try {
            setLoading(true);
            await login(formData.email, formData.password);
            setSuccess(true);
            setTimeout(() => router.push("/chats"), 1000);
        } catch {
            setError("Неверный email или пароль.");
        } finally {
            setLoading(false);
        }
    }

    return { error, loading, success, handleLogin };
};

export default useHandleLogin;
