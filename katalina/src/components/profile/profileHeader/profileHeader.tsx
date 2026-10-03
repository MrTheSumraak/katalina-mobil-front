"use client"

import { useState } from "react"
import { Camera, Circle, MessageCircle, Pencil, Phone } from "lucide-react"
import AvatarUploadModal from "@/components/modalWindow/avatarUrlUpload"
import { useStartChat } from "@/hooks/useStartChat"

interface IProfileHeader {
    avatarUrl: string | null
    username: string
    isMe: boolean
    isOnline: boolean
    lastSeen: string | null
    userId: string
}

const ProfileHeader = ({ avatarUrl, isMe, isOnline, lastSeen, username, userId }: IProfileHeader) => {
    const [modalOpen, setModalOpen] = useState(false)
    const { startChat, isStarting } = useStartChat()

    const [localAvatarUrl, setLocalAvatarUrl] = useState(avatarUrl)
    const effectiveAvatarUrl = localAvatarUrl ?? avatarUrl

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative">
                {isMe ? (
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
                ) : (
                    <div className="w-20 h-20 rounded-full bg-surface-2 border-2 border-primary overflow-hidden flex items-center justify-center">
                        {effectiveAvatarUrl ? (
                            <img src={effectiveAvatarUrl} alt={username} className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-2xl text-text-muted">{username.charAt(0).toUpperCase()}</span>
                        )}
                    </div>
                )}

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
                    <button
                        onClick={() => startChat(userId)}
                        disabled={isStarting}
                        className="flex items-center gap-1.5 bg-primary text-white text-xs rounded-full px-4 py-2 disabled:opacity-50"
                    >
                        <MessageCircle size={13} />
                        {isStarting ? "Открываем..." : "Написать"}
                    </button>
                    <button className="flex items-center gap-1.5 bg-surface-2 text-text-muted text-xs rounded-full px-4 py-2">
                        <Phone size={13} />
                        Позвонить
                    </button>
                </div>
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