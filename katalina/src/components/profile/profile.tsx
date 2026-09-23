// "use client"

// import { useGetUserProfile } from "@/hooks/useGetUserProfile";
// import { useLogout } from "@/hooks/useLogout";
// import Loader from "@/ui/loader/loader";
// import {
//     Image as ImageIcon,
//     FileText,
//     Link as LinkIcon,
//     User,
//     Pencil,
//     Mail,
//     Phone,
//     LogOut,
//     Cake,
//     Settings,
//     Bell,
//     Lock,
//     Palette,
//     Info,
//     ChevronRight,
// } from "lucide-react";
// import ProfileHeader from "./profileHeader/profileHeader";
// import ProfileContacts from "./profileContacts/profileContacts";

// interface IProfile {
//     id: string
// }

// const Profile = ({ id }: IProfile) => {
//     const { profile, isMe, error, isError, isLoading, refetch } = useGetUserProfile(id)
//     const { handleLogout, loading: isLoggingOut } = useLogout()

//     if (isLoading) {
//         return (
//             <div className="flex flex-col h-full bg-bg items-center justify-center">
//                 <Loader label="Загружаем профиль..." />
//             </div>
//         )
//     }

//     if (isError || !profile) {
//         return (
//             <div className="flex flex-col h-full bg-bg items-center justify-center gap-2">
//                 <p className="text-red-400 text-sm">{error?.message ?? "Профиль не найден"}</p>
//                 <button onClick={() => refetch()} className="text-primary text-sm">Повторить</button>
//             </div>
//         )
//     }

//     const displayName = profile.firstName && profile.lastName
//         ? `${profile.firstName} ${profile.lastName}`
//         : profile.username

//     const isOnline = profile.status ?? false
//     const lastSeen = profile.lastSeenAt
//         ? new Date(profile.lastSeenAt).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
//         : null

//     const birthday = profile.birthday
//         ? new Date(profile.birthday).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
//         : null

//     return (
//         <div className="flex flex-col h-full bg-bg">
//             <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
//                 <h1 className="text-sm font-medium">{isMe ? 'My Profile' : `Profile ${profile.lastName}`}</h1>
//                 {isMe ? (
//                     <button className="text-sm text-primary">Save</button>
//                 ) : (
//                     <button className="text-text-muted">
//                         <Settings size={18} />
//                     </button>
//                 )}
//             </div>

//             <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-5">
//                 <ProfileHeader avatarUrl={profile.avatarUrl} isMe={isMe} isOnline={isOnline} lastSeen={lastSeen} username={profile.username} />

//                 <div className="grid grid-cols-3 gap-2">
//                     {[
//                         { icon: ImageIcon, value: "1.2k", label: "Media" },
//                         { icon: FileText, value: "458", label: "Files" },
//                         { icon: LinkIcon, value: "89", label: "Links" },
//                     ].map(({ icon: Icon, value, label }) => (
//                         <div key={label} className="bg-surface-2 rounded-xl py-3 flex flex-col items-center gap-1">
//                             <Icon size={16} className="text-primary" />
//                             <span className="text-sm font-semibold">{value}</span>
//                             <span className="text-[10px] text-text-muted">{label}</span>
//                         </div>
//                     ))}
//                 </div>

//                 <div className="flex flex-col gap-1.5">
//                     <span className="text-[10px] text-text-muted tracking-wide">DISPLAY NAME</span>
//                     <div className="flex items-center justify-between bg-surface-2 rounded-xl px-3 py-2.5">
//                         <span className="text-sm">{displayName}</span>
//                         <User size={14} className="text-text-muted" />
//                     </div>
//                 </div>

//                 {(isMe || profile.bio) && (
//                     <div className="flex flex-col gap-1.5">
//                         <span className="text-[10px] text-text-muted tracking-wide">О СЕБЕ</span>
//                         <div className="flex items-center justify-between bg-surface-2 rounded-xl px-3 py-2.5">
//                             <span className="text-sm text-text-muted">
//                                 {profile.bio || (isMe ? "Добавить описание" : "")}
//                             </span>
//                             {isMe && <Pencil size={13} className="text-text-muted shrink-0" />}
//                         </div>
//                     </div>
//                 )}

//                 <div className="flex flex-col gap-1.5">
//                     <span className="text-[10px] text-text-muted tracking-wide">ACCOUNT INFO</span>
//                     <ProfileContacts isMe={isMe} email={profile.email} phone={profile.phone} birthday={birthday} />
//                 </div>

//                 {isMe && (
//                     <div className="flex flex-col gap-1.5">
//                         <span className="text-[10px] text-text-muted tracking-wide">SETTINGS</span>
//                         <div className="flex flex-col bg-surface-2 rounded-xl overflow-hidden">
//                             {[
//                                 { icon: Bell, label: "Уведомления" },
//                                 { icon: Lock, label: "Приватность и безопасность" },
//                                 { icon: Palette, label: "Оформление" },
//                                 { icon: Info, label: "О приложении" },
//                             ].map(({ icon: Icon, label }, i, arr) => (
//                                 <button
//                                     key={label}
//                                     className={`flex items-center gap-3 px-3 py-2.5 ${i !== arr.length - 1 ? "border-b border-border" : ""
//                                         }`}
//                                 >
//                                     <Icon size={15} className="text-text-muted shrink-0" />
//                                     <span className="text-sm flex-1 text-left">{label}</span>
//                                     <ChevronRight size={14} className="text-text-muted shrink-0" />
//                                 </button>
//                             ))}
//                         </div>
//                     </div>
//                 )}

//                 {isMe && (
//                     <button
//                         onClick={() => handleLogout()}
//                         disabled={isLoggingOut}
//                         className="flex items-center justify-center gap-2 border border-red-500/30 text-red-400 rounded-xl py-2.5 text-sm disabled:opacity-50"
//                     >
//                         <LogOut size={14} />
//                         {isLoggingOut ? "Выходим..." : "Logout from Katalina"}
//                     </button>
//                 )}
//             </div>
//         </div>
//     );
// }

// export default Profile

"use client"

import { useGetUserProfile } from "@/hooks/useGetUserProfile";
import { useLogout } from "@/hooks/useLogout";
import Loader from "@/ui/loader/loader";
import {
    Image as ImageIcon,
    FileText,
    Link as LinkIcon,
    User,
    Pencil,
    Mail,
    Phone,
    LogOut,
    Cake,
    Settings,
    Bell,
    Lock,
    Palette,
    Info,
    ChevronRight,
} from "lucide-react";
import ProfileHeader from "./profileHeader/profileHeader";
import ProfileContacts from "./profileContacts/profileContacts";

interface IProfile {
    id: string
}

const Profile = ({ id }: IProfile) => {
    const { profile, isMe, error, isError, isLoading, refetch } = useGetUserProfile(id)
    const { handleLogout, loading: isLoggingOut } = useLogout()

    if (isLoading) {
        return (
            <div className="flex flex-col h-full bg-bg items-center justify-center">
                <Loader label="Загружаем профиль..." />
            </div>
        )
    }

    if (isError || !profile) {
        return (
            <div className="flex flex-col h-full bg-bg items-center justify-center gap-2">
                <p className="text-red-400 text-sm">{error?.message ?? "Профиль не найден"}</p>
                <button onClick={() => refetch()} className="text-primary text-sm">Повторить</button>
            </div>
        )
    }

    const displayName = profile.firstName && profile.lastName
        ? `${profile.firstName} ${profile.lastName}`
        : profile.username

    const isOnline = profile.status ?? false
    const lastSeen = profile.lastSeenAt
        ? new Date(profile.lastSeenAt).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
        : null

    return (
        <div className="flex flex-col h-full bg-bg">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
                <h1 className="text-sm font-medium">{isMe ? 'My Profile' : `Profile ${profile.lastName}`}</h1>
                {isMe ? (
                    <button className="text-sm text-primary">Save</button>
                ) : (
                    <button className="text-text-muted">
                        <Settings size={18} />
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-5">
                <ProfileHeader avatarUrl={profile.avatarUrl} isMe={isMe} isOnline={isOnline} lastSeen={lastSeen} username={profile.username} />

                <div className="grid grid-cols-3 gap-2">
                    {[
                        { icon: ImageIcon, value: "1.2k", label: "Media" },
                        { icon: FileText, value: "458", label: "Files" },
                        { icon: LinkIcon, value: "89", label: "Links" },
                    ].map(({ icon: Icon, value, label }) => (
                        <div key={label} className="bg-surface-2 rounded-xl py-3 flex flex-col items-center gap-1">
                            <Icon size={16} className="text-primary" />
                            <span className="text-sm font-semibold">{value}</span>
                            <span className="text-[10px] text-text-muted">{label}</span>
                        </div>
                    ))}
                </div>

                <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] text-text-muted tracking-wide">DISPLAY NAME</span>
                    <div className="flex items-center justify-between bg-surface-2 rounded-xl px-3 py-2.5">
                        <span className="text-sm">{displayName}</span>
                        <User size={14} className="text-text-muted" />
                    </div>
                </div>

                {(isMe || profile.bio) && (
                    <div className="flex flex-col gap-1.5">
                        <span className="text-[10px] text-text-muted tracking-wide">О СЕБЕ</span>
                        <div className="flex items-center justify-between bg-surface-2 rounded-xl px-3 py-2.5">
                            <span className="text-sm text-text-muted">
                                {profile.bio || (isMe ? "Добавить описание" : "")}
                            </span>
                            {isMe && <Pencil size={13} className="text-text-muted shrink-0" />}
                        </div>
                    </div>
                )}

                <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] text-text-muted tracking-wide">ACCOUNT INFO</span>
                    <ProfileContacts isMe={isMe} email={profile.email} phone={profile.phone} birthday={profile.birthday} />
                </div>

                {isMe && (
                    <div className="flex flex-col gap-1.5">
                        <span className="text-[10px] text-text-muted tracking-wide">SETTINGS</span>
                        <div className="flex flex-col bg-surface-2 rounded-xl overflow-hidden">
                            {[
                                { icon: Bell, label: "Уведомления" },
                                { icon: Lock, label: "Приватность и безопасность" },
                                { icon: Palette, label: "Оформление" },
                                { icon: Info, label: "О приложении" },
                            ].map(({ icon: Icon, label }, i, arr) => (
                                <button
                                    key={label}
                                    className={`flex items-center gap-3 px-3 py-2.5 ${i !== arr.length - 1 ? "border-b border-border" : ""
                                        }`}
                                >
                                    <Icon size={15} className="text-text-muted shrink-0" />
                                    <span className="text-sm flex-1 text-left">{label}</span>
                                    <ChevronRight size={14} className="text-text-muted shrink-0" />
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {isMe && (
                    <button
                        onClick={() => handleLogout()}
                        disabled={isLoggingOut}
                        className="flex items-center justify-center gap-2 border border-red-500/30 text-red-400 rounded-xl py-2.5 text-sm disabled:opacity-50"
                    >
                        <LogOut size={14} />
                        {isLoggingOut ? "Выходим..." : "Logout from Katalina"}
                    </button>
                )}
            </div>
        </div>
    );
}

export default Profile