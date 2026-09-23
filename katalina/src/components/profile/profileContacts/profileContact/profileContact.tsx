'use client'

import { Pencil } from "lucide-react"
import { useState } from "react"
import { TIcon } from "../profileContacts"
import { useMutation, useQueryClient } from "@tanstack/react-query"

interface IProfileContacts {
    icon: TIcon
    label: string
    value?: string | null
    isMe?: boolean
    type?: "text" | "tel" | "date"
    onUpdate?: (value: string) => Promise<unknown>
}

const formatDisplayValue = (value: string | null | undefined, type?: string) => {
    if (!value) return value
    if (type !== "date") return value
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
}

const ProfileContact = ({ icon, label, value, isMe, type = "text", onUpdate }: IProfileContacts) => {
    const queryClient = useQueryClient();

    const [inputValue, setInputValue] = useState<string>(value || '')
    const [isUpdate, setIsUpdate] = useState<boolean>(false)

    const mutation = useMutation({
        mutationFn: onUpdate,
        onSuccess: () => {
            // Реальные ключи запросов профиля — ["profile", "me"] (useGetMe) и
            // ["profile", userId, isMe] (useGetUserProfile). Раньше здесь был
            // инвалидейт по ["user"], которого не существует — карточка
            // визуально не обновлялась после сохранения.
            queryClient.invalidateQueries({
                predicate: (query) => query.queryKey[0] === "profile",
            });
            setIsUpdate(false);
        },
        onError: (err) => {
            console.error('Ошибка обновления:', err);
        },
    });

    const renderIcon = () => {
        const IconComponent = icon
        return <IconComponent size={16} className="text-primary" />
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
                            <input
                                type={type}
                                className="w-full bg-surface-2 text-sm text-text-muted border border-border rounded-md px-2 py-1"
                                defaultValue={value || ''}
                                onChange={(e) => setInputValue(e.target.value)}
                            />
                            {
                                mutation.isPending ?
                                    <p className="text-sm text-text-muted mt-1">Обновление...</p>
                                    :
                                    <div className="flex items-center gap-2">
                                        <button className="text-sm text-primary mt-1" onClick={() => mutation.mutate(inputValue)}>
                                            Сохранить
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
            {isMe && onUpdate && (
                <button onClick={() => setIsUpdate(!isUpdate)} className="text-text-muted shrink-0">
                    <Pencil size={13} className="text-text-muted shrink-0" />
                </button>
            )}
        </div>
    )
}

export default ProfileContact