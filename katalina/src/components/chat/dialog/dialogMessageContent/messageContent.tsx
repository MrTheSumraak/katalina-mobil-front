import { Message } from "@/hooks/useChat";
import Loader from "@/ui/loader/loader";

interface IMessageContent {
    ref: any
    isLoading: boolean
    messegesArray: Message[]
    meId: string | undefined
}

const INPUT_BAR_HEIGHT = 55;

const MessageContent = ({ isLoading, messegesArray, ref, meId }: IMessageContent) => {
    return (
        <div
            ref={ref}
            className="flex-1 max-h-[80%] overflow-y-auto  px-4 flex flex-col gap-3"
            style={{ paddingBottom: `calc(${INPUT_BAR_HEIGHT}px + env(safe-area-inset-bottom) + 16px)` }}
        >
            {isLoading ? (
                <Loader label="Загружаем переписку..." />
            ) : (
                <>
                    {messegesArray.length > 0 && (
                        <div className="flex justify-center">
                            <span className="text-[10px] tracking-wide text-text-muted bg-surface-2 px-3 py-1 rounded-full">
                                TODAY
                            </span>
                        </div>
                    )}

                    {messegesArray.length === 0 ? (
                        <div className="flex flex-1 items-center justify-center">
                            <p className="text-text-muted text-sm">Сообщений пока нет — напишите первым</p>
                        </div>
                    ) : (
                        messegesArray.map((message) => {
                            const isMe = message.senderId === meId;
                            return (
                                <div
                                    key={message.id}
                                    className={`flex flex-col max-w-[78%] ${isMe ? "self-end items-end" : "self-start items-start"}`}
                                >
                                    <div
                                        className={`px-4 py-2.5 text-sm leading-snug rounded-bubble transition-opacity ${isMe ? "bg-primary text-white rounded-br-md" : "bg-surface-2 text-text rounded-bl-md"} ${message.pending ? "opacity-60" : ""}`}
                                    >
                                        {message.content}
                                    </div>
                                    <span className="text-[10px] text-text-muted mt-1">
                                        {message.createdAt
                                            ? new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                                            : ""}
                                        {message.pending && " · отправка..."}
                                    </span>
                                </div>
                            );
                        })
                    )}
                </>
            )}
        </div>
    )
}

export default MessageContent