"use client"

import { MutationFunction, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

export const useUpdateProfileInformation = (onUpdate: (value: string) => Promise<unknown>) => {
    const queryClient = useQueryClient();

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

    return {
        isUpdate,
        setIsUpdate,
        mutation,
    }
}