// hooks/useHandleRegister.ts
"use client";

import { TFormData } from "@/components/register/formRegister/formConfig/formConfig";
import { register } from "@/lib/api/register/register";
import { createUserName } from "@/lib/helpers/createUserName/createUserName";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

const useHandleRegister = (formData: TFormData, agree: boolean) => {
    const router = useRouter();
    const [validationError, setValidationError] = useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: () => {
            const userName = createUserName(formData.email);
            return register({ ...formData, userName });
        },
        onSuccess: () => {
            setTimeout(() => router.push("/chats"), 1000);
        },
    });

    function handleRegister() {
        setValidationError(null);

        if (!formData.email.trim()) {
            setValidationError("Введите email!");
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            setValidationError("Пароли не совпадают!");
            return;
        }
        if (!agree) return;

        mutation.mutate();
    }

    const error = validationError ?? (mutation.isError ? "Ошибка регистрации. Попробуйте ещё раз." : null);

    return {
        error,
        loading: mutation.isPending,
        success: mutation.isSuccess,
        handleRegister,
    };
};

export default useHandleRegister;