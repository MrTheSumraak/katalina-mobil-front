// Chats.tsx — единственный владелец состояния поиска
"use client"

import DialogList from "../dialogList/dialogList"
import UserSearch from "@/components/userSearch/userSearch"
import { useGetChats } from "@/hooks/useGetChats"
import { useSearch } from "@/hooks/useSearch"

const Chats = () => {
    const { data, error } = useGetChats()
    const { query, setQuery, results, isLoading } = useSearch()

    return (
        <div className="flex flex-col w-full h-full">
            <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
                <h1 className="text-xl font-semibold text-primary">Katalina</h1>
            </div>

            <UserSearch
                query={query}
                setQuery={setQuery}
                results={results}
                isLoading={isLoading}
            />

            {!query.trim() && (
                <div className="flex-1 overflow-y-auto w-full">
                    {!data || data.length === 0 ? (
                        <div className="flex items-center justify-center w-full h-full">
                            <p className="text-text-muted">Нет чатов</p>
                        </div>
                    ) : (
                        <DialogList dialogs={data} />
                    )}
                </div>
            )}
        </div>
    )
}

export default Chats