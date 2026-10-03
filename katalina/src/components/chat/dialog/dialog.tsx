// "use client";

// import { useChat } from "@/hooks/useChat";
// import { useUserStore } from "@/store/user.store";
// import { useEffect, useRef, useState } from "react";
// import MessageContent from "./dialogMessageContent/messageContent";
// import MessageInput from "./dialogMessageInput/messageInput";
// import DialogHeader from "./dialogHeader/dialogHeader";

// interface IDialog {
//     chatId: string;
// }

// const Dialog = ({ chatId }: IDialog) => {
//     const me = useUserStore((s) => s.me);
//     const { activeCompanionId } = useUserStore();

//     const [inputValue, setInputValue] = useState("");
//     const { messages = [], sendMessage, isLoading, error, companionOnline } = useChat({
//         chatId,
//         senderId: me?.id,
//     });

//     const messagesRef = useRef<HTMLDivElement | null>(null);

//     // автоскролл вниз при изменении сообщений
//     useEffect(() => {
//         const el = messagesRef.current;
//         if (!el) return;
//         el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
//     }, [messages.length]);

//     const handleSendMessage = () => {
//         const text = inputValue.trim();
//         if (!text) return;
//         const sent = sendMessage(text);
//         if (sent) setInputValue("");
//     };

//     const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
//         if (e.key === "Enter" && !e.shiftKey) {
//             e.preventDefault();
//             handleSendMessage();
//         }
//     };

//     return (
//         <div className="flex flex-col h-screen bg-bg overflow-hidden">
//             {/* Header */}
//             <DialogHeader chatId={chatId} companionOnline={companionOnline} companionId={activeCompanionId[chatId] || null} />

//             {/* Messages */}
//             <MessageContent
//                 isLoading={isLoading}
//                 meId={me?.id}
//                 messegesArray={messages}
//                 ref={messagesRef} />

//             {error && (
//                 <div className="fixed left-0 right-0 bottom-22 flex justify-center z-30 px-3">
//                     <span className="text-xs text-red-400 bg-surface-2 px-3 py-1.5 rounded-full">{error}</span>
//                 </div>
//             )}

//             {/* Fixed Input bar */}
//             <MessageInput
//                 inputValue={inputValue}
//                 onKeyDown={handleKeyDown}
//                 onSendMessage={handleSendMessage}
//                 setInputValue={setInputValue} />
//         </div>
//     );
// };

// export default Dialog;

"use client";

import { useChat } from "@/hooks/useChat";
import { useUserStore } from "@/store/user.store";
import { useEffect, useRef, useState } from "react";
import MessageContent from "./dialogMessageContent/messageContent";
import MessageInput from "./dialogMessageInput/messageInput";
import DialogHeader from "./dialogHeader/dialogHeader";
import { AttachmentCategory } from "@/lib/helpers/attachmentValidation/attachmentValidation";

interface IDialog {
    chatId: string;
}

const Dialog = ({ chatId }: IDialog) => {
    const me = useUserStore((s) => s.me);
    const { activeCompanionId } = useUserStore();

    const [inputValue, setInputValue] = useState("");
    const { messages = [], sendMessage, sendAttachments, isLoading, error, companionOnline } = useChat({
        chatId,
        senderId: me?.id,
    });

    const messagesRef = useRef<HTMLDivElement | null>(null);

    // автоскролл вниз при изменении сообщений
    useEffect(() => {
        const el = messagesRef.current;
        if (!el) return;
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, [messages.length]);

    const handleSendMessage = () => {
        const text = inputValue.trim();
        if (!text) return;
        const sent = sendMessage(text);
        if (sent) setInputValue("");
    };

    const handleSendAttachments = (
        files: { file: File; category: AttachmentCategory }[],
        caption: string
    ) => {
        sendAttachments(files, caption);
        setInputValue("");
    };

    const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className="flex flex-col h-screen bg-bg overflow-hidden">
            {/* Header */}
            <DialogHeader chatId={chatId} companionOnline={companionOnline} companionId={activeCompanionId[chatId] || null} />

            {/* Messages */}
            <MessageContent
                isLoading={isLoading}
                meId={me?.id}
                messegesArray={messages}
                ref={messagesRef} />

            {error && (
                <div className="fixed left-0 right-0 bottom-22 flex justify-center z-30 px-3">
                    <span className="text-xs text-red-400 bg-surface-2 px-3 py-1.5 rounded-full">{error}</span>
                </div>
            )}

            {/* Fixed Input bar */}
            <MessageInput
                inputValue={inputValue}
                onKeyDown={handleKeyDown}
                onSendMessage={handleSendMessage}
                onSendAttachments={handleSendAttachments}
                setInputValue={setInputValue} />
        </div>
    );
};

export default Dialog;