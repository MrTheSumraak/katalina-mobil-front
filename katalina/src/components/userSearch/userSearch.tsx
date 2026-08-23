"use client"

import { SearchUser } from "@/lib/api/search/search"
import Loader from "@/ui/loader/loader"
import { Search } from "lucide-react"
import { useRouter } from "next/navigation"

interface IUserSearch {
    query: string
    setQuery: (value: string) => void
    results: SearchUser[]
    isLoading: boolean
}

const UserSearch = ({ query, setQuery, results, isLoading }: IUserSearch) => {
    const router = useRouter()

    return (
        <div className="flex flex-col w-full">
            <div className="px-4 pb-3 shrink-0">
                <div className="flex items-center gap-2 bg-surface-2 rounded-xl px-3 py-2">
                    <Search size={16} className="text-text-muted shrink-0" />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search conversations..."
                        className="flex-1 bg-transparent text-sm text-text placeholder:text-text-muted outline-none"
                    />
                </div>
            </div>

            {query.trim() && (
                <ul className="flex flex-col px-2">
                    {isLoading && (
                        <div className="py-4">
                            <Loader size={6} fullHeight={false} />
                        </div>
                    )}
                    {!isLoading && results.length === 0 && (
                        <p className="px-2 py-3 text-sm text-text-muted">Никого не найдено</p>
                    )}
                    {!isLoading &&
                        results.map((user) => (
                            <li
                                key={user.id}
                                onClick={() => router.push(`/profile/${user.id}`)}
                                className="flex items-center gap-3 px-2 py-2 rounded-xl cursor-pointer active:bg-surface-2 transition-colors"
                            >
                                <div className="w-10 h-10 rounded-full bg-surface-2 overflow-hidden shrink-0 flex items-center justify-center">
                                    {user.avatarUrl ? (
                                        <img
                                            src={user.avatarUrl}
                                            alt={user.username}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-sm font-medium text-text-muted">
                                            {user.username.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <span className="text-sm font-medium truncate">
                                        {user.firstName && user.lastName
                                            ? `${user.firstName} ${user.lastName}`
                                            : user.username}
                                    </span>
                                    <span className="text-xs text-text-muted truncate">
                                        @{user.username}
                                    </span>
                                </div>
                            </li>
                        ))}
                </ul>
            )}
        </div>
    )
}

export default UserSearch