"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Camera, Loader2, Trash2, Upload, X, ZoomIn } from "lucide-react"


//  * Модальное окно загрузки и установки аватарки.
//  *
//  * Флоу:
//  *  1. Пользователь выбирает файл (drag&drop или клик) — берём готовый File.
//  *  2. Показываем круглый кроппер с зумом; пользователь двигает/масштабирует.
//  *  3. По кнопке "Сохранить" рисуем выбранную область на canvas 512×512,
//  *     получаем JPEG-Blob и отправляем на бэкенд как multipart/form-data.
//  *  4. Бэкенд (POST /users/me/avatar) сохраняет файл и возвращает новый URL —
//  *     передаём его наверх через onUploaded, чтобы обновить UI сразу,
//  *     без повторного GET /users/me.
//  *
//  * Запросы идут через Next.js API-роут /api/users/me/avatar, который
//  * проксирует их на Go-бэкенд (см. app/api/users/me/avatar/route.ts) —
//  * так браузер всегда обращается на свой же origin, и куки с access_token
//  * долетают без лишней возни с CORS на клиенте.

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_FILE_BYTES = 5 * 1024 * 1024
const OUTPUT_SIZE = 512

interface AvatarUploadModalProps {
    open: boolean
    onClose: () => void
    currentAvatarUrl: string | null
    username: string
    // Вызывается сразу после успешной загрузки/удаления с новым URL (или null при удалении).
    onAvatarChange: (avatarUrl: string | null) => void
}

const AvatarUploadModal = ({
    open,
    onClose,
    currentAvatarUrl,
    username,
    onAvatarChange,
}: AvatarUploadModalProps) => {
    const [imageSrc, setImageSrc] = useState<string | null>(null)
    const [zoom, setZoom] = useState(1)
    const [offset, setOffset] = useState({ x: 0, y: 0 })
    const [error, setError] = useState<string | null>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [isRemoving, setIsRemoving] = useState(false)

    const fileInputRef = useRef<HTMLInputElement>(null)
    const imgElRef = useRef<HTMLImageElement>(null)
    const naturalSizeRef = useRef({ width: 0, height: 0 })
    const dragStateRef = useRef<{ startX: number; startY: number; origin: { x: number; y: number } } | null>(null)

    // Сброс состояния при каждом открытии модалки.
    useEffect(() => {
        if (open) {
            setImageSrc(null)
            setZoom(1)
            setOffset({ x: 0, y: 0 })
            setError(null)
            setIsSaving(false)
            setIsRemoving(false)
        }
    }, [open])

    useEffect(() => {
        return () => {
            if (imageSrc) URL.revokeObjectURL(imageSrc)
        }
    }, [imageSrc])

    if (!open) return null

    const validateAndLoadFile = (file: File | undefined | null) => {
        if (!file) return
        if (!ACCEPTED_TYPES.includes(file.type)) {
            setError("Поддерживаются только JPEG, PNG и WebP")
            return
        }
        if (file.size > MAX_FILE_BYTES) {
            setError("Файл слишком большой (макс. 5 МБ)")
            return
        }
        setError(null)
        setZoom(1)
        setOffset({ x: 0, y: 0 })
        setImageSrc(URL.createObjectURL(file))
    }

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        validateAndLoadFile(e.target.files?.[0])
        e.target.value = ""
    }

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        setIsDragging(false)
        validateAndLoadFile(e.dataTransfer.files?.[0])
    }

    const handleImageLoad = () => {
        const el = imgElRef.current
        if (el) {
            naturalSizeRef.current = { width: el.naturalWidth, height: el.naturalHeight }
        }
    }

    // Драг картинки внутри круглой рамки кроппера.
    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        dragStateRef.current = { startX: e.clientX, startY: e.clientY, origin: offset }
        e.currentTarget.setPointerCapture(e.pointerId)
    }
    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!dragStateRef.current) return
        const dx = e.clientX - dragStateRef.current.startX
        const dy = e.clientY - dragStateRef.current.startY
        setOffset({ x: dragStateRef.current.origin.x + dx, y: dragStateRef.current.origin.y + dy })
    }
    const handlePointerUp = () => {
        dragStateRef.current = null
    }

    // Рендерит текущий кроп в canvas и возвращает JPEG Blob.
    const exportCroppedBlob = (): Promise<Blob | null> => {
        return new Promise((resolve) => {
            const el = imgElRef.current
            if (!el) return resolve(null)

            const frame = 224 // размер видимой круглой рамки в px (см. CropFrame)
            const canvas = document.createElement("canvas")
            canvas.width = OUTPUT_SIZE
            canvas.height = OUTPUT_SIZE
            const ctx = canvas.getContext("2d")
            if (!ctx) return resolve(null)

            const scaleToCanvas = OUTPUT_SIZE / frame
            const drawWidth = el.width * zoom * scaleToCanvas
            const drawHeight = el.height * zoom * scaleToCanvas
            const drawX = OUTPUT_SIZE / 2 - drawWidth / 2 + offset.x * scaleToCanvas
            const drawY = OUTPUT_SIZE / 2 - drawHeight / 2 + offset.y * scaleToCanvas

            ctx.fillStyle = "#ffffff"
            ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE)
            ctx.drawImage(el, drawX, drawY, drawWidth, drawHeight)

            canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.92)
        })
    }

    const handleSave = async () => {
        setError(null)
        const blob = await exportCroppedBlob()
        if (!blob) {
            setError("Не удалось обработать изображение")
            return
        }

        const formData = new FormData()
        formData.append("avatar", blob, "avatar.jpg")

        setIsSaving(true)
        try {
            const res = await fetch("/api/user/uploadAvatar", {
                method: "POST",
                credentials: "include",
                body: formData,
            })
            const json = await res.json().catch(() => null)
            if (!res.ok || json?.status !== "ok") {
                throw new Error(json?.message || "Не удалось сохранить аватарку")
            }
            onAvatarChange(json.data.avatarUrl as string)
            onClose()
        } catch (err) {
            setError(err instanceof Error ? err.message : "Не удалось сохранить аватарку")
        } finally {
            setIsSaving(false)
        }
    }

    const handleRemove = async () => {
        setError(null)
        setIsRemoving(true)
        try {
            const res = await fetch("/api/user/uploadAvatar", {
                method: "DELETE",
                credentials: "include",
            })
            const json = await res.json().catch(() => null)
            if (!res.ok || json?.status !== "ok") {
                throw new Error(json?.message || "Не удалось удалить аватарку")
            }
            onAvatarChange(null)
            onClose()
        } catch (err) {
            setError(err instanceof Error ? err.message : "Не удалось удалить аватарку")
        } finally {
            setIsRemoving(false)
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
            role="presentation"
        >
            <div
                className="w-full max-w-sm rounded-2xl bg-bg border border-surface-2 p-5 shadow-xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Загрузка аватарки"
            >
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-medium">Аватарка</h2>
                    <button
                        onClick={onClose}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-text-muted hover:bg-surface-2"
                        aria-label="Закрыть"
                    >
                        <X size={16} />
                    </button>
                </div>

                {!imageSrc ? (
                    <>
                        <div className="flex flex-col items-center gap-3 mb-4">
                            <div className="w-24 h-24 rounded-full bg-surface-2 border-2 border-primary overflow-hidden flex items-center justify-center">
                                {currentAvatarUrl ? (
                                    <img src={currentAvatarUrl} alt={username} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-3xl text-text-muted">{username.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                        </div>

                        <div
                            onDragOver={(e) => {
                                e.preventDefault()
                                setIsDragging(true)
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`flex flex-col items-center gap-2 rounded-xl border-2 border-dashed py-8 px-4 cursor-pointer transition-colors ${isDragging ? "border-primary bg-surface-2" : "border-surface-2 hover:border-primary"
                                }`}
                        >
                            <Upload size={20} className="text-text-muted" />
                            <p className="text-xs text-text-muted text-center">
                                Перетащите фото сюда или{" "}
                                <span className="text-primary font-medium">выберите файл</span>
                            </p>
                            <p className="text-[11px] text-text-muted">JPEG, PNG или WebP, до 5 МБ</p>
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={handleFileInputChange}
                        />

                        {error && <p className="text-xs text-red-500 mt-3">{error}</p>}

                        {currentAvatarUrl && (
                            <button
                                onClick={handleRemove}
                                disabled={isRemoving}
                                className="w-full flex items-center justify-center gap-1.5 text-xs text-red-500 mt-4 py-2 rounded-full hover:bg-surface-2 disabled:opacity-50"
                            >
                                {isRemoving ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                                Удалить аватарку
                            </button>
                        )}
                    </>
                ) : (
                    <>
                        <div
                            className="relative w-full aspect-square rounded-xl bg-surface-2 overflow-hidden select-none touch-none"
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerCancel={handlePointerUp}
                        >
                            <img
                                ref={imgElRef}
                                src={imageSrc}
                                alt="Предпросмотр"
                                onLoad={handleImageLoad}
                                draggable={false}
                                className="absolute top-1/2 left-1/2 max-w-none pointer-events-none"
                                style={{
                                    transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                                }}
                            />
                            {/* Затемнение снаружи круглой области + видимая рамка */}
                            <div
                                className="absolute inset-0 pointer-events-none"
                                style={{
                                    boxShadow: "0 0 0 999px rgba(0,0,0,0.55) inset",
                                    borderRadius: "9999px",
                                    margin: "auto",
                                    width: "224px",
                                    height: "224px",
                                    top: "50%",
                                    left: "50%",
                                    transform: "translate(-50%, -50%)",
                                    border: "2px solid rgba(255,255,255,0.85)",
                                }}
                            />
                        </div>

                        <div className="flex items-center gap-2 mt-4">
                            <ZoomIn size={14} className="text-text-muted" />
                            <input
                                type="range"
                                min={1}
                                max={3}
                                step={0.01}
                                value={zoom}
                                onChange={(e) => setZoom(Number(e.target.value))}
                                className="w-full accent-primary"
                            />
                        </div>

                        {error && <p className="text-xs text-red-500 mt-3">{error}</p>}

                        <div className="flex items-center gap-2 mt-4">
                            <button
                                onClick={() => {
                                    if (imageSrc) URL.revokeObjectURL(imageSrc)
                                    setImageSrc(null)
                                }}
                                disabled={isSaving}
                                className="flex-1 text-xs rounded-full py-2.5 bg-surface-2 text-text-muted disabled:opacity-50"
                            >
                                Выбрать другое
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="flex-1 flex items-center justify-center gap-1.5 text-xs rounded-full py-2.5 bg-primary text-white disabled:opacity-50"
                            >
                                {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Camera size={13} />}
                                Сохранить
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default AvatarUploadModal