"use client";

import { useChat } from "@/hooks/useChat";
import { useUserStore } from "@/store/user.store";
import SendIcon from "@/ui/icons/sendIcon";
import { ChevronLeft, Phone, Video, MoreVertical, Plus, Smile, Mic } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface IDialog {
    chatId: string;
}

const INPUT_BAR_HEIGHT = 72; // px, используем в стиле и для padding-bottom основного контейнера

const Dialog = ({ chatId }: IDialog) => {
    const router = useRouter();
    const user = useUserStore((s) => s.user);
    const me = useUserStore((s) => s.me);

    const [inputValue, setInputValue] = useState("");
    const { messages = [], sendMessage, isConnected, isLoading, error } = useChat({
        chatId,
        senderId: user?.id,
    });

    const messagesRef = useRef<HTMLDivElement | null>(null);

    // автоскролл вниз при изменении сообщений
    useEffect(() => {
        const el = messagesRef.current;
        if (!el) return;
        // плавный скролл к низу
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, [messages.length]);

    const handleSendMessage = () => {
        const text = inputValue.trim();
        if (!text) return;
        sendMessage(text);
        setInputValue("");
    };

    const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className="flex w-screen flex-col h-screen bg-bg">
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border">
                <button
                    onClick={() => {
                        if (window.history.length > 2) {
                            router.back()
                        } else {
                            router.push("/")
                        }
                    }}
                    aria-label="Назад"
                >
                    <ChevronLeft size={22} className="text-text-muted shrink-0" />
                </button>

                <div className="w-9 h-9 rounded-full bg-surface-2 shrink-0" />

                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">Sarah Jenkins</p>
                    <p className={`text-xs ${isConnected ? "text-online" : "text-text-muted"}`}>
                        {isConnected ? "Online" : "Offline"}
                    </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                    <button aria-label="Позвонить" className="text-text-muted"><Phone size={18} /></button>
                    <button aria-label="Видео" className="text-text-muted"><Video size={18} /></button>
                    <button aria-label="Ещё" className="text-text-muted"><MoreVertical size={18} /></button>
                </div>
            </div>

            {/* Messages — добавлен padding-bottom чтобы не перекрывались фиксированным инпутом */}
            <div
                ref={messagesRef}
                className="flex-1 overflow-y-auto py-4 px-4 flex flex-col gap-3"
                style={{ paddingBottom: `calc(${INPUT_BAR_HEIGHT}px + env(safe-area-inset-bottom) + 16px)` }}
            >
                <div className="flex justify-center">
                    <span className="text-[10px] tracking-wide text-text-muted bg-surface-2 px-3 py-1 rounded-full">
                        TODAY
                    </span>
                </div>

                {isLoading ? (
                    <div className="flex flex-1 items-center justify-center">
                        <p className="text-text-muted">Загрузка...</p>
                    </div>
                ) : (
                    messages.map((message) => {
                        const isMe = message.senderId === me?.id;
                        return (
                            <div
                                key={message.id}
                                className={`flex flex-col max-w-[78%] ${isMe ? "self-end items-end" : "self-start items-start"}`}
                            >
                                <div
                                    className={`px-4 py-2.5 text-sm leading-snug rounded-bubble ${isMe ? "bg-primary text-white rounded-br-md" : "bg-surface-2 text-text rounded-bl-md"}`}
                                >
                                    {message.content}
                                </div>
                                <span className="text-[10px] text-text-muted mt-1">
                                    {message.createdAt ? new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                                </span>
                            </div>
                        );
                    })
                )}

                {/* Пример медиа-сообщения (можешь удалить) */}
                <div className="self-start flex flex-col items-start max-w-[78%]">
                    <div className="w-56 h-32 rounded-bubble bg-linear-to-br from-primary/40 to-surface-2 relative overflow-hidden flex items-end p-2">
                        <span className="text-[10px] text-white/80 bg-black/30 px-1.5 py-0.5 rounded">10:28 AM</span>
                    </div>
                    <div className="flex gap-1 mt-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-text-muted" />
                        <span className="w-1.5 h-1.5 rounded-full bg-text-muted" />
                        <span className="w-1.5 h-1.5 rounded-full bg-text-muted" />
                    </div>
                </div>
            </div>

            {/* Fixed Input bar — центрируется на десктопе, full width на мобиле, прозрачный фон, без границ */}
            <div
                className="max-w-fit fixed left-0 right-0 bottom-0 flex items-center z-40"
                style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            >
                {/* Центрирующий контейнер: full width на мобиле, ограниченная ширина и центр на десктопе */}
                <div className="flex justify-center">
                    <div className="w-full px-3" style={{ maxWidth: 980 }}>
                        <div
                            className="flex items-center gap-3"
                            style={{ height: INPUT_BAR_HEIGHT }}
                        >
                            {/* Left action */}
                            <button
                                type="button"
                                className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0"
                                aria-label="Добавить"
                            >
                                <Plus size={18} className="text-text-muted" />
                            </button>

                            {/* Input wrapper — занимает всё доступное пространство */}
                            <div className="flex items-center gap-3 flex-1 bg-transparent rounded-full px-4 py-2">
                                <div className="flex items-center gap-3 flex-1 bg-surface-2 rounded-full px-3 py-2 w-full">
                                    <input
                                        type="text"
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Message..."
                                        aria-label="Сообщение"
                                        className="w-full bg-transparent text-sm text-text placeholder:text-text-muted outline-none resize-none"
                                    />
                                    <button type="button" className="p-1 rounded-full hover:bg-white/5" aria-label="Emoji">
                                        <Smile size={18} className="text-text-muted" />
                                    </button>
                                </div>
                            </div>

                            {/* Right actions */}
                            <div className="flex items-center gap-2 ml-1">
                                <button
                                    type="button"
                                    className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0"
                                    aria-label="Голосовое сообщение"
                                >
                                    <Mic size={18} className="text-primary" />
                                </button>

                                <button
                                    type="button"
                                    onClick={handleSendMessage}
                                    className="w-10 h-10 rounded-full bg-linear-to-br from-[#7c3aed] to-[#4f46e5] flex items-center justify-center text-white shrink-0"
                                    aria-label="Отправить сообщение"
                                >
                                    <SendIcon />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


        </div>
    );
};

export default Dialog;






// "use client"

// import { useChat } from "@/hooks/useChat";
// import { useUserStore } from "@/store/user.store";
// import SendIcon from "@/ui/icons/sendIcon";
// import { ChevronLeft, Phone, Video, MoreVertical, Plus, Smile, Mic } from "lucide-react";
// import { useParams, useRouter } from "next/navigation";
// import { useEffect, useState } from "react";

// interface IDialog {
//     chatId: string
// }

// const Dialog = ({ chatId }: IDialog) => {
//     const router = useRouter()
//     // const chatId = params.chatId as string
//     const user = useUserStore((state) => state.user)
//     const me = useUserStore((state) => state.me)
//     const [inputValue, setInputValue] = useState("")
//     const { messages, sendMessage, isConnected, isLoading, error } = useChat({
//         chatId,
//         senderId: user?.id,
//     })

//     const handleSendMessage = () => {
//         if (!inputValue.trim()) return
//         sendMessage(inputValue)
//         setInputValue("")
//     }

//     return (
//         <div className="flex flex-col h-screen bg-bg">
//             {/* Header */}
//             <div className="flex items-center gap-3 px-3 py-3 border-b border-border">
//                 <button onClick={() => router.back()}>
//                     <ChevronLeft size={22} className="text-text-muted shrink-0" />
//                 </button>

//                 <div className="w-9 h-9 rounded-full bg-surface-2 shrink-0" />

//                 <div className="flex-1 min-w-0">
//                     <p className="text-sm font-medium truncate">Sarah Jenkins</p>
//                     <p className={`text-xs ${isConnected ? "text-online" : "text-text-muted"}`}>
//                         {isConnected ? "Online" : "Ofline"}
//                     </p>
//                 </div>

//                 <div className="flex items-center gap-4 shrink-0">
//                     <Phone size={18} className="text-text-muted" />
//                     <Video size={18} className="text-text-muted" />
//                     <MoreVertical size={18} className="text-text-muted" />
//                 </div>
//             </div>

//             {/* Messages */}
//             <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
//                 <div className="flex justify-center">
//                     <span className="text-[10px] tracking-wide text-text-muted bg-surface-2 px-3 py-1 rounded-full">
//                         TODAY
//                     </span>
//                 </div>

//                 {
//                     isLoading ? (
//                         <div className="flex flex-col h-full bg-bg items-center justify-center">
//                             <p className="text-text-muted">Загрузка...</p>
//                         </div>
//                     ) : (messages.map((message) => {
//                         const isMe = message.senderId === me?.id
//                         return (
//                             <div
//                                 key={message.id}
//                                 className={`flex flex-col max-w-[78%] ${isMe ? "self-end items-end" : "self-start items-start"
//                                     }`}
//                             >
//                                 <div
//                                     className={`px-4 py-2.5 text-sm leading-snug rounded-bubble ${isMe
//                                         ? "bg-primary text-white rounded-br-md"
//                                         : "bg-surface-2 text-text rounded-bl-md"
//                                         }`}
//                                 >
//                                     {message.content}
//                                 </div>
//                                 <span className="text-[10px] text-text-muted mt-1">{message.createdAt}</span>
//                             </div>
//                         )
//                     }))
//                 }

//                 {/* Media message */}
//                 <div className="self-start flex flex-col items-start max-w-[78%]">
//                     <div className="w-56 h-32 rounded-bubble bg-linear-to-br from-primary/40 to-surface-2 relative overflow-hidden flex items-end p-2">
//                         <span className="text-[10px] text-white/80 bg-black/30 px-1.5 py-0.5 rounded">
//                             10:28 AM
//                         </span>
//                     </div>
//                     <div className="flex gap-1 mt-1.5">
//                         <span className="w-1.5 h-1.5 rounded-full bg-text-muted" />
//                         <span className="w-1.5 h-1.5 rounded-full bg-text-muted" />
//                         <span className="w-1.5 h-1.5 rounded-full bg-text-muted" />
//                     </div>
//                 </div>
//             </div>

//             {/* Quick actions */}
//             {/* <div className="flex justify-around py-2 border-t border-border">
//                 <button className="flex flex-col items-center gap-1 text-text-muted">
//                     <ImageIcon size={18} />
//                     <span className="text-[10px]">Gallery</span>
//                 </button>
//                 <button className="flex flex-col items-center gap-1 text-text-muted">
//                     <Paperclip size={18} />
//                     <span className="text-[10px]">Files</span>
//                 </button>
//                 <button className="flex flex-col items-center gap-1 text-text-muted">
//                     <Users size={18} />
//                     <span className="text-[10px]">Contact</span>
//                 </button>
//             </div> */}

//             {/* Input bar */}
//             <div
//                 className="flex items-center gap-3 px-3 pt-2 border-t border-border bg-bg"
//                 style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom))" }}
//             >
//                 {/* Left action */}
//                 <button
//                     type="button"
//                     className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0"
//                     aria-label="Добавить"
//                 >
//                     <Plus size={18} className="text-text-muted" />
//                 </button>

//                 {/* Input wrapper — занимает всё доступное пространство */}
//                 <div className="flex items-center gap-3 flex-1 bg-surface-2 rounded-full px-4 py-2">
//                     <input
//                         type="text"
//                         value={inputValue}
//                         onChange={(e) => setInputValue(e.target.value)}
//                         placeholder="Message..."
//                         aria-label="Сообщение"
//                         className="w-full bg-transparent text-sm text-text placeholder:text-text-muted outline-none"
//                     />
//                     <button type="button" className="p-1 rounded-full hover:bg-white/5">
//                         <Smile size={18} className="text-text-muted" />
//                     </button>
//                 </div>

//                 {/* Right actions */}
//                 <div className="flex items-center gap-2 ml-1">
//                     <button
//                         type="button"
//                         className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0"
//                         aria-label="Голосовое сообщение"
//                     >
//                         <Mic size={18} className="text-primary" />
//                     </button>

//                     <button
//                         type="submit"
//                         onClick={handleSendMessage}
//                         className="w-10 h-10 rounded-full bg-linear-to-br from-[#7c3aed] to-[#4f46e5] flex items-center justify-center text-white shrink-0"
//                         aria-label="Отправить сообщение"
//                     >
//                         <SendIcon />
//                     </button>
//                 </div>
//             </div>

//         </div>
//     );
// }

// export default Dialog