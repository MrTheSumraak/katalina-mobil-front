'use client'

import { Pencil } from "lucide-react"
import { useState } from "react"
import { TIcon } from "../profileInfo"
import { useUpdateProfileInformation } from "@/hooks/useUpdateProfileInformation"

interface IProfileInfoField {
    icon: TIcon
    label: string
    value?: string | null
    isMe?: boolean
    type?: "text" | "tel" | "date" | "textarea"
    maxLength?: number
    // null — валидно, string — текст ошибки. Без validate поле считается
    // всегда валидным (используется для email — он вообще не редактируется).
    validate?: (value: string) => string | null
    onUpdate?: (value: string) => Promise<unknown>
}

const formatDisplayValue = (value: string | null | undefined, type?: string) => {
    if (!value) return value
    if (type !== "date") return value
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
}

const ProfileInfoField = ({ icon, label, value, isMe, type = "text", maxLength, validate, onUpdate }: IProfileInfoField) => {
    const [inputValue, setInputValue] = useState<string>(value || '')
    // Показываем ошибку валидации только после того, как юзер реально
    // тронул поле — иначе обязательный Display Name будет "красным" сразу
    // при открытии формы, до какого-либо ввода, что выглядит как баг.
    const [touched, setTouched] = useState(false)

    const { mutation, isUpdate, setIsUpdate } = useUpdateProfileInformation(onUpdate ? onUpdate : async (value: string) => {
        console.warn(`onUpdate not provided for ${label}, value: ${value}`)
    })

    const validationError = validate ? validate(inputValue) : null
    const canSave = !validationError

    const renderIcon = () => {
        const IconComponent = icon
        return <IconComponent size={16} className="text-primary" />
    }

    const startEditing = () => {
        setInputValue(value || '')
        setTouched(false)
        setIsUpdate(true)
    }

    const handleSave = () => {
        setTouched(true)
        if (!canSave) return
        mutation.mutate(inputValue)
    }

    return (
        <div className="flex items-center gap-3 bg-surface-2 rounded-xl px-3 py-2.5" key={label}>
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                {renderIcon()}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-[10px] text-text-muted">{label}</p>
                {
                    isUpdate ?
                        <div>
                            {type === "textarea" ? (
                                <textarea
                                    className="w-full bg-surface-2 text-sm text-text-muted border border-border rounded-md px-2 py-1 resize-none"
                                    rows={2}
                                    maxLength={maxLength}
                                    defaultValue={value || ''}
                                    onChange={(e) => {
                                        setTouched(true)
                                        setInputValue(e.target.value)
                                    }}
                                />
                            ) : (
                                <input
                                    type={type}
                                    className="w-full bg-surface-2 text-sm text-text-muted border border-border rounded-md px-2 py-1"
                                    maxLength={maxLength}
                                    defaultValue={value || ''}
                                    onChange={(e) => {
                                        setTouched(true)
                                        setInputValue(e.target.value)
                                    }}
                                />
                            )}

                            {touched && validationError && (
                                <p className="text-xs text-red-500 mt-1">{validationError}</p>
                            )}

                            {
                                mutation.isPending ?
                                    <p className="text-sm text-text-muted mt-1">Обновление...</p>
                                    :
                                    <div className="flex items-center gap-2">
                                        <button
                                            className="text-sm text-primary mt-1 disabled:opacity-40 disabled:cursor-not-allowed"
                                            disabled={touched && !canSave}
                                            onClick={handleSave}
                                        >
                                            Сохранить
                                        </button>
                                        <button
                                            className="text-sm text-text-muted mt-1"
                                            onClick={() => setIsUpdate(false)}
                                        >
                                            Отмена
                                        </button>
                                        {
                                            mutation.isError &&
                                            <p className="text-sm text-red-500 mt-1">Ошибка обновления</p>
                                        }
                                    </div>
                            }
                        </div>
                        :
                        <p className="text-sm truncate">
                            {formatDisplayValue(value, type) || (isMe ? "Не указан" : "")}
                        </p>
                }
            </div>
            {isMe && onUpdate && !isUpdate && (
                <button onClick={startEditing} className="text-text-muted shrink-0">
                    <Pencil size={13} className="text-text-muted shrink-0" />
                </button>
            )}
        </div>
    )
}

export default ProfileInfoField