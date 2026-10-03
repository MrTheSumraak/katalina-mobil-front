// "use client"

// import DialogList from "../dialogList/dialogList"
// import UserSearch from "@/components/userSearch/userSearch"
// import { useGetChats } from "@/hooks/useGetChats"
// import { useSearch } from "@/hooks/useSearch"
// import Loader from "@/ui/loader/loader"

// const Chats = () => {
//     const { data, error, isLoading: isChatsLoading } = useGetChats()
//     const { query, setQuery, results, isLoading } = useSearch()

//     return (
//         <div className="flex flex-col w-full h-full">
//             <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
//                 <h1 className="text-xl font-semibold text-primary">Katalina</h1>
//             </div>

//             <UserSearch
//                 query={query}
//                 setQuery={setQuery}
//                 results={results}
//                 isLoading={isLoading}
//             />

//             {!query.trim() && (
//                 <div className="flex-1 overflow-y-auto w-full flex flex-col">
//                     {isChatsLoading ? (
//                         <Loader label="Загружаем чаты..." />
//                     ) : error ? (
//                         <div className="flex flex-1 items-center justify-center">
//                             <p className="text-red-400 text-sm">Не удалось загрузить чаты</p>
//                         </div>
//                     ) : !data || data.length === 0 ? (
//                         <div className="flex flex-1 items-center justify-center">
//                             <p className="text-text-muted">Нет чатов</p>
//                         </div>
//                     ) : (
//                         <DialogList dialogs={data} />
//                     )}
//                 </div>
//             )}
//         </div>
//     )
// }

// export default Chats

"use client"

import { useChatListSocket } from "@/hooks/Usechatlistsocket"
import DialogList from "../dialogList/dialogList"
import UserSearch from "@/components/userSearch/userSearch"
import { useGetChats } from "@/hooks/useGetChats"
import { useSearch } from "@/hooks/useSearch"
import { useUserStore } from "@/store/user.store"
import Loader from "@/ui/loader/loader"

const Chats = () => {
    const me = useUserStore((s) => s.me)
    const { data, error, isLoading: isChatsLoading } = useGetChats()
    const { query, setQuery, results, isLoading } = useSearch()

    // Живой сокет для списка чатов — без него новые сообщения и смена
    // онлайн-статуса появлялись в списке только после перезагрузки
    // страницы (у открытого диалога свой отдельный сокет, этот экран —
    // без него.)
    useChatListSocket(me?.id)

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
                <div className="flex-1 overflow-y-auto w-full flex flex-col">
                    {isChatsLoading ? (
                        <Loader label="Загружаем чаты..." />
                    ) : error ? (
                        <div className="flex flex-1 items-center justify-center">
                            <p className="text-red-400 text-sm">Не удалось загрузить чаты</p>
                        </div>
                    ) : !data || data.length === 0 ? (
                        <div className="flex flex-1 items-center justify-center">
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