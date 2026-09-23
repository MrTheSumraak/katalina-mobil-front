"use client"

import { useState } from "react"
import { Camera, Circle, MessageCircle, Pencil, Phone } from "lucide-react"
import Link from "next/link"
import AvatarUploadModal from "@/components/modalWindow/avatarUrlUpload"

interface IProfileHeader {
    avatarUrl: string | null
    username: string
    isMe: boolean
    isOnline: string
    lastSeen: string | null
}

const ProfileHeader = ({ avatarUrl, isMe, isOnline, lastSeen, username }: IProfileHeader) => {
    const [modalOpen, setModalOpen] = useState(false)
    // Локальный оверрайд, чтобы аватарка обновилась в UI сразу после
    // сохранения, без ожидания повторного запроса профиля с сервера.
    const [localAvatarUrl, setLocalAvatarUrl] = useState(avatarUrl)

    const effectiveAvatarUrl = localAvatarUrl ?? avatarUrl

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative">
                {
                    isMe ?
                        <button
                            onClick={() => setModalOpen(true)}
                            className="w-20 h-20 rounded-full bg-surface-2 border-2 border-primary overflow-hidden flex items-center justify-center"
                        >
                            {effectiveAvatarUrl ? (
                                <img src={effectiveAvatarUrl} alt={username} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-2xl text-text-muted">{username.charAt(0).toUpperCase()}</span>
                            )}
                        </button>
                        :
                        <div className="w-20 h-20 rounded-full bg-surface-2 border-2 border-primary overflow-hidden flex items-center justify-center">
                            {effectiveAvatarUrl ? (
                                <img src={effectiveAvatarUrl} alt={username} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-2xl text-text-muted">{username.charAt(0).toUpperCase()}</span>
                            )}
                        </div>
                }

                {isMe && (
                    <button
                        onClick={() => setModalOpen(true)}
                        className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-primary flex items-center justify-center"
                    >
                        <Camera size={12} className="text-white" />
                    </button>
                )}
                <span
                    className={`absolute top-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-bg ${isOnline ? "bg-green-500" : "bg-text-muted"
                        }`}
                />
            </div>
            <p className="text-sm font-medium">@{username}</p>
            <p className="text-[11px] text-text-muted flex items-center gap-1">
                <Circle size={6} className={isOnline ? "fill-green-500 text-green-500" : "fill-text-muted text-text-muted"} />
                {isOnline ? "в сети" : lastSeen ? `был(а) в сети ${lastSeen}` : "не в сети"}
            </p>

            {!isMe && (
                <div className="flex items-center gap-2 mt-1">
                    <Link href={`/`} className="flex items-center gap-1.5 bg-primary text-white text-xs rounded-full px-4 py-2">
                        <MessageCircle size={13} />
                        Написать
                    </Link>
                    <button className="flex items-center gap-1.5 bg-surface-2 text-text-muted text-xs rounded-full px-4 py-2">
                        <Phone size={13} />
                        Позвонить
                    </button>
                </div>
            )}

            {isMe && (
                <button className="flex items-center gap-1.5 text-primary text-xs mt-1">
                    <Pencil size={12} />
                    Изменить профиль
                </button>
            )}

            {isMe && (
                <AvatarUploadModal
                    open={modalOpen}
                    onClose={() => setModalOpen(false)}
                    currentAvatarUrl={effectiveAvatarUrl}
                    username={username}
                    onAvatarChange={(url) => setLocalAvatarUrl(url)}
                />
            )}
        </div>
    )
}

export default ProfileHeader