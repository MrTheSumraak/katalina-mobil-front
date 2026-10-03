// import { Mic, Plus, SendIcon, Smile } from "lucide-react"

// interface IMessageInput {
//     inputValue: string
//     setInputValue: (mes: string) => void
//     onKeyDown: (e) => void
//     onSendMessage: (content: string) => void
// }

// const MessageInput = ({ inputValue, onKeyDown, onSendMessage, setInputValue }: IMessageInput) => {
//     return (
//         <div
//             className="fixed bottom-0 left-0 right-0 z-40 bg-bg"
//             style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
//         >
//             <div className="w-full flex justify-center"  >
//                 <div className="w-full px-3" style={{ maxWidth: 980, margin: "0 auto" }}>
//                     <div className="flex items-center justify-between" >
//                         <button
//                             type="button"
//                             className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0"
//                             aria-label="Добавить"
//                         >
//                             <Plus size={18} className="text-text-muted" />
//                         </button>

//                         <div className="w-full flex items-center gap-3 flex-1 bg-transparent rounded-full px-0 py-2">
//                             <div className="flex items-center gap-3 flex-1 bg-surface-2 rounded-full px-3 py-2 w-full">
//                                 <input
//                                     type="text"
//                                     value={inputValue}
//                                     onChange={(e) => setInputValue(e.target.value)}
//                                     onKeyDown={onKeyDown}
//                                     placeholder="Message..."
//                                     aria-label="Сообщение"
//                                     className="w-full bg-transparent text-sm text-text placeholder:text-text-muted outline-none resize-none"
//                                 />
//                                 <button type="button" className="p-1 rounded-full hover:bg-white/5" aria-label="Emoji">
//                                     <Smile size={18} className="text-text-muted" />
//                                 </button>
//                             </div>
//                         </div>

//                         <div className="flex items-center gap-2 ml-1">
//                             <button
//                                 type="button"
//                                 className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0"
//                                 aria-label="Голосовое сообщение"
//                             >
//                                 <Mic size={18} className="text-primary" />
//                             </button>

//                             <button
//                                 type="button"
//                                 onClick={onSendMessage}
//                                 className="w-10 h-10 rounded-full bg-linear-to-br from-[#7c3aed] to-[#4f46e5] flex items-center justify-center text-white shrink-0"
//                                 aria-label="Отправить сообщение"
//                             >
//                                 <SendIcon />
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     )
// }

// export default MessageInput

import { Mic, Plus, SendIcon, Smile, X } from "lucide-react"
import { useRef, useState } from "react"
import { validateAttachmentFile, ATTACHMENT_ACCEPT, AttachmentCategory } from "@/lib/helpers/attachmentValidation/attachmentValidation"

interface StagedFile {
    file: File
    previewUrl: string
    category: AttachmentCategory
}

interface IMessageInput {
    inputValue: string
    setInputValue: (mes: string) => void
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
    onSendMessage: (content: string) => void
    onSendAttachments: (files: { file: File; category: AttachmentCategory }[], caption: string) => void
}

const MessageInput = ({ inputValue, onKeyDown, onSendMessage, setInputValue, onSendAttachments }: IMessageInput) => {
    const [staged, setStaged] = useState<StagedFile[]>([])
    const [fileError, setFileError] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFilesSelected = (fileList: FileList | null) => {
        if (!fileList || fileList.length === 0) return

        const next: StagedFile[] = []
        let firstError: string | null = null

        Array.from(fileList).forEach((file) => {
            const { error, category } = validateAttachmentFile(file)
            if (error || !category) {
                firstError = firstError ?? `${file.name}: ${error}`
                return
            }
            next.push({ file, previewUrl: URL.createObjectURL(file), category })
        })

        setFileError(firstError)
        setStaged((prev) => [...prev, ...next])
    }

    const removeStaged = (index: number) => {
        setStaged((prev) => {
            URL.revokeObjectURL(prev[index].previewUrl)
            return prev.filter((_, i) => i !== index)
        })
    }

    const clearStaged = () => {
        staged.forEach((s) => URL.revokeObjectURL(s.previewUrl))
        setStaged([])
    }

    const handleSend = () => {
        if (staged.length > 0) {
            onSendAttachments(
                staged.map(({ file, category }) => ({ file, category })),
                inputValue.trim()
            )
            clearStaged()
            setInputValue("")
            return
        }
        onSendMessage(inputValue)
    }

    return (
        <div
            className="fixed bottom-0 left-0 right-0 z-40 bg-bg"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
            <div className="w-full flex justify-center">
                <div className="w-full px-3" style={{ maxWidth: 980, margin: "0 auto" }}>

                    {staged.length > 0 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-2">
                            {staged.map((s, i) => (
                                <div
                                    key={s.previewUrl}
                                    className="relative shrink-0 w-14 h-14 rounded-lg overflow-hidden bg-surface-2"
                                >
                                    {s.category === "image" ? (
                                        <img src={s.previewUrl} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <video src={s.previewUrl} className="w-full h-full object-cover" muted />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeStaged(i)}
                                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/60 flex items-center justify-center"
                                        aria-label="Убрать файл"
                                    >
                                        <X size={10} className="text-white" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {fileError && <p className="text-[11px] text-red-400 pb-1.5">{fileError}</p>}

                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0"
                            aria-label="Прикрепить фото или видео"
                        >
                            <Plus size={18} className="text-text-muted" />
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept={ATTACHMENT_ACCEPT}
                            multiple
                            className="hidden"
                            onChange={(e) => {
                                handleFilesSelected(e.target.files)
                                e.target.value = "" // чтобы можно было выбрать тот же файл повторно
                            }}
                        />

                        <div className="w-full flex items-center gap-3 flex-1 bg-transparent rounded-full px-0 py-2">
                            <div className="flex items-center gap-3 flex-1 bg-surface-2 rounded-full px-3 py-2 w-full">
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={onKeyDown}
                                    placeholder={staged.length > 0 ? "Добавить подпись..." : "Message..."}
                                    aria-label="Сообщение"
                                    className="w-full bg-transparent text-sm text-text placeholder:text-text-muted outline-none resize-none"
                                />
                                <button type="button" className="p-1 rounded-full hover:bg-white/5" aria-label="Emoji">
                                    <Smile size={18} className="text-text-muted" />
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 ml-1">
                            {/* Голосовых сообщений в этой версии нет — кнопка
                                намеренно задизейблена, а не просто ничего
                                не делает по клику (это было бы похоже на баг). */}
                            <button
                                type="button"
                                disabled
                                className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center shrink-0 opacity-40 cursor-not-allowed"
                                aria-label="Голосовые сообщения пока недоступны"
                                title="Голосовые сообщения скоро"
                            >
                                <Mic size={18} className="text-text-muted" />
                            </button>

                            <button
                                type="button"
                                onClick={handleSend}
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