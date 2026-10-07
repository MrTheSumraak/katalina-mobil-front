"use client";

import useHandleLogin, { TLoginFormData } from "@/hooks/useHandleLogin";
import CustomInput from "@/ui/custiomInput/custiomInput";
import CustomToast from "@/ui/customToast/customToast";
import PersonIcon from "@/ui/icons/personIcon";
import { InlineSpinner } from "@/ui/loader/loader";
import Link from "next/link";
import { useState, useEffect } from "react";

const FormLogin = () => {
    const [formData, setFormData] = useState<TLoginFormData>({
        email: "",
        password: "",
    });

    const { error, loading, success, handleLogin } = useHandleLogin(formData);

    useEffect(() => {
        if (error) {
            CustomToast({ message: error, title: "Ошибка!", type: "error" });
        }
        if (success) {
            CustomToast({
                message: "Добро пожаловать!",
                title: "Успешный вход",
                type: "success",
            });
        }
    }, [error, success]);

    const set = (key: keyof TLoginFormData) => (value: string) =>
        setFormData((prev) => ({ ...prev, [key]: value }));

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleLogin();
            }}

            className="flex flex-col gap-3"
        >
            <div className="flex flex-col gap-1.25 animate-[fadeUp_.5s_ease_.12s_both]">
                <label className="text-[11px] font-semibold text-white/38 tracking-[.5px] uppercase">
                    Электронная почта
                </label>
                <CustomInput
                    name="email"
                    value={formData.email}
                    labelName=""
                    idInput="email"
                    placeholder="you@example.com"
                    image={<PersonIcon />}
                    setValue={set("email")}
                />
            </div>

            <div className="flex flex-col gap-1.25 animate-[fadeUp_.5s_ease_.2s_both]">
                <div className="flex justify-between items-center">
                    <label className="text-[11px] font-semibold text-white/38 tracking-[.5px] uppercase">
                        Пароль
                    </label>
                    <Link
                        href="/forgot-password"
                        className="text-[11px] text-[#a78bfa] hover:text-[#c4b5fd] transition-colors"
                    >
                        Забыли пароль?
                    </Link>
                </div>
                <CustomInput
                    name="password"
                    value={formData.password}
                    labelName=""
                    idInput="password"
                    placeholder="Введите пароль"
                    image={<PersonIcon />}
                    setValue={set("password")}
                // onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                />
            </div>

            {error && (
                <p className="text-[#f87171] text-[12.5px] text-center animate-[fadeUp_.3s_ease]">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={loading || success}
                className="w-full py-2.75 rounded-[11px] text-white text-[14px] font-semibold flex items-center justify-center gap-1.75 transition-opacity active:scale-[.98] disabled:opacity-35 disabled:cursor-not-allowed animate-[fadeUp_.5s_ease_.28s_both]"
                style={{
                    background: success
                        ? "linear-gradient(135deg,#059669,#0891b2)"
                        : "linear-gradient(135deg,#7c3aed,#4f46e5)",
                }}
            >
                {loading ? (
                    <>
                        <InlineSpinner /> Входим...
                    </>
                ) : (
                    "✦ Войти"
                )}
            </button>

            <div className="flex items-center gap-3 my-1 animate-[fadeUp_.5s_ease_.32s_both]">
                <div className="flex-1 h-px bg-white/[.07]" />
                <span className="text-white/20 text-[12px]">или</span>
                <div className="flex-1 h-px bg-white/[.07]" />
            </div>

            <p className="text-center text-white/38 text-[13px] animate-[fadeUp_.5s_ease_.36s_both]">
                Нет аккаунта?{" "}
                <Link
                    href="/register"
                    className="text-[#a78bfa] hover:text-[#c4b5fd] transition-colors"
                >
                    Создать
                </Link>
            </p>
        </form>
    );
};

export default FormLogin;
