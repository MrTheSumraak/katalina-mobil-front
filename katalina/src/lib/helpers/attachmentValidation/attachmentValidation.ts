// Зеркалит ограничения бэка (handlers/attachments.go): до 50 МБ, только
// обычные фото/видео форматы — голосовые туда намеренно не включены, их
// в этой версии нет вообще. Бэк всё равно перепроверит реальный тип файла
// по сигнатуре содержимого; это только чтобы не гонять в сеть то, что
// заведомо отклонится, и показать причину сразу, а не после round-trip.

const MAX_ATTACHMENT_BYTES = 50 * 1024 * 1024

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]
const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"]

export const ATTACHMENT_ACCEPT = [...ACCEPTED_IMAGE_TYPES, ...ACCEPTED_VIDEO_TYPES].join(",")

export type AttachmentCategory = "image" | "video"

export interface AttachmentValidationResult {
    error: string | null
    category: AttachmentCategory | null
}

export const validateAttachmentFile = (file: File): AttachmentValidationResult => {
    if (file.size > MAX_ATTACHMENT_BYTES) {
        return { error: "Файл слишком большой (макс. 50 МБ)", category: null }
    }
    if (ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        return { error: null, category: "image" }
    }
    if (ACCEPTED_VIDEO_TYPES.includes(file.type)) {
        return { error: null, category: "video" }
    }
    return { error: "Поддерживаются только изображения и видео", category: null }
}