"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { login } from "@/lib/api/login";
import { useUserStore } from "@/store/user.store";

export type TLoginFormData = { email: string; password: string };

const useHandleLogin = (formData: TLoginFormData) => {
    const router = useRouter();
    const setMe = useUserStore((s) => s.setMe);
    const [validationError, setValidationError] = useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: () => login(formData.email, formData.password),
        onSuccess: (profile) => {
            if (profile) setMe(profile);
            setTimeout(() => router.push("/"), 1000);
        },
    });

    function handleLogin() {
        setValidationError(null);

        if (!formData.email.trim()) {
            setValidationError("Введите email!");
            return;
        }
        if (!formData.password.trim()) {
            setValidationError("Введите пароль!");
            return;
        }

        mutation.mutate();
    }

    const error =
        validationError ??
        (mutation.isError
            ? mutation.error instanceof Error
                ? mutation.error.message
                : "Неверный email или пароль."
            : null);

    return {
        error,
        loading: mutation.isPending,
        success: mutation.isSuccess,
        handleLogin,
    };
};

export default useHandleLogin;