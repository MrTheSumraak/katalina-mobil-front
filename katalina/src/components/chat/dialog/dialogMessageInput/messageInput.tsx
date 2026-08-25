import { Mic, Plus, SendIcon, Smile } from "lucide-react"

interface IMessageInput {
    inputValue: string
    setInputValue: (mes: string) => void
    onKeyDown: (e) => void
    onSendMessage: (content: string) => void
}

const MessageInput = ({ inputValue, onKeyDown, onSendMessage, setInputValue }: IMessageInput) => {
    return (
        <div
            className="fixed bottom-0 left-0 right-0 z-40 bg-bg"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
            <div className="w-full flex justify-center"  >
                <div className="w-full px-3" style={{ maxWidth: 980, margin: "0 auto" }}>
                    <div className="flex items-center justify-between" >
                        <button
                            type="button"
                            className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0"
                            aria-label="Добавить"
                        >
                            <Plus size={18} className="text-text-muted" />
                        </button>

                        <div className="w-full flex items-center gap-3 flex-1 bg-transparent rounded-full px-0 py-2">
                            <div className="flex items-center gap-3 flex-1 bg-surface-2 rounded-full px-3 py-2 w-full">
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={onKeyDown}
                                    placeholder="Message..."
                                    aria-label="Сообщение"
                                    className="w-full bg-transparent text-sm text-text placeholder:text-text-muted outline-none resize-none"
                                />
                                <button type="button" className="p-1 rounded-full hover:bg-white/5" aria-label="Emoji">
                                    <Smile size={18} className="text-text-muted" />
                                </button>
                            </div>
                        </div>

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
                                onClick={onSendMessage}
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
    )
}

export default MessageInput