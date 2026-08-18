"use client";

import { TFormData } from "@/components/register/formRegister/formConfig/formConfig";
import { register } from "@/lib/api/register/register";
import { createUserName } from "@/lib/helpers/createUserName/createUserName";
import { useRouter } from "next/navigation";
import { useState } from "react";

const useHandleRegister = (
    formData: TFormData,
    agree: boolean,
) => {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [success, setSuccess] = useState<boolean>(false);
    async function handleRegister() {
        setError(null);
        if (!formData.email.trim()) {
            setError("Введите email!");
            return;
        }
        const userName = createUserName(formData.email);
        if (formData.password !== formData.confirmPassword) {
            setError("Пароли не совпадают!");
            return;
        }
        if (!agree) return;
        try {
            setLoading(true);
            await register({ ...formData, userName });
            setSuccess(true);
            setTimeout(() => router.push("/chats"), 1000);
        } catch {
            setError("Ошибка регистрации. Попробуйте ещё раз.");
        } finally {
            setLoading(false);
        }
    }

    return { error, loading, success, handleRegister };
};

export default useHandleRegister;
