"use client";

import { useEffect, useMemo, useState } from "react";
import Toggle from "@/ui/toogle/toogle";
import FieldGroup from "./fieldGroup/fieldGroup";
import { getFieldGroup, TFormData } from "./formConfig/formConfig";
import useHandleRegister from "@/hooks/useRegister";
import CustomToast from "@/ui/customToast/customToast";
import { InlineSpinner } from "@/ui/loader/loader";

const FormRegister = () => {
    const [agree, setAgree] = useState<boolean>(false);
    const [formData, setFormData] = useState<TFormData>({
        firstName: "",
        lastName: "",
        userName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    // Убедись, что useHandleRegister возвращает дефолтные значения (false/null), а не undefined
    const { error = null, loading = false, success = false, handleRegister } =
        useHandleRegister(formData, agree);

    // Мемоизируем поле группы, чтобы getFieldGroup не генерировал разный результат при каждом render
    const fieldGroups = useMemo(() => getFieldGroup(setFieldValue, formData), [formData]);

    useEffect(() => {
        if (error) {
            CustomToast({
                message: error,
                title: "Ошибка!",
                type: "error",
            });
        }

        if (success) {
            CustomToast({
                message: "Регистрация прошла успешно!",
                title: "Ура!",
                type: "success",
            });
        }
    }, [error, success]);

    // Правильная сигнатура: ключи соответствуют TFormData
    function setFieldValue(key: keyof TFormData) {
        return (value: string) => setFormData((prev) => ({ ...prev, [key]: value }));
    }

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                handleRegister();
            }}
            className="flex flex-col gap-3"
        >
            <div className="grid grid-cols-2 gap-2.5">
                {fieldGroups.slice(0, 2).map((fieldGroup) => (
                    <FieldGroup
                        key={fieldGroup.inputProps.name ?? fieldGroup.label} // стабильный ключ
                        label={fieldGroup.label}
                        delay={fieldGroup.delay}
                        inputProps={fieldGroup.inputProps}
                    />
                ))}
            </div>

            {fieldGroups.slice(3).map((fieldGroup) => (
                <FieldGroup
                    key={fieldGroup.inputProps.name ?? fieldGroup.label}
                    label={fieldGroup.label}
                    delay={fieldGroup.delay}
                    inputProps={fieldGroup.inputProps}
                />
            ))}

            {error && (
                <p className="text-[#f87171] text-[12.5px] text-center animate-[fadeUp_.3s_ease]">
                    {error}
                </p>
            )}

            <div className="flex items-center gap-2.5 py-1 animate-[fadeUp_.5s_ease_.48s_both]">
                <Toggle active={agree} onChange={(v: boolean) => setAgree(v)} />
                <span className="text-[12.5px] text-white/38">
                    Я принимаю{" "}
                    <a
                        href="/terms"
                        className="text-[#a78bfa] hover:text-[#c4b5fd] transition-colors"
                    >
                        Условия использования
                    </a>{" "}
                    и{" "}
                    <a
                        href="/privacy"
                        className="text-[#a78bfa] hover:text-[#c4b5fd] transition-colors"
                    >
                        Политику конфиденциальности
                    </a>
                </span>
            </div>

            <button
                type="submit"
                disabled={!agree || loading || success}
                className="w-full py-2.75 rounded-[11px] text-white font-semibold flex items-center justify-center gap-1.75 transition-opacity active:scale-[.98] disabled:opacity-35 disabled:cursor-not-allowed animate-[fadeUp_.5s_ease_.54s_both]"
                style={{
                    background: success
                        ? "linear-gradient(135deg,#059669,#0891b2)"
                        : "linear-gradient(135deg,#7c3aed,#4f46e5)",
                }}
            >
                {loading ? (
                    <>
                        <InlineSpinner /> Создаём аккаунт...
                    </>
                ) : (
                    "✦ Создать аккаунт"
                )}
            </button>
        </form>
    );
};

export default FormRegister;
