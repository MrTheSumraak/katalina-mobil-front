// Форматирует ISO-дату под список диалогов, в духе Telegram/WhatsApp:
//   сегодня       → "14:04"
//   вчера         → "Вчера"
//   эта неделя    → "Пн" / "Вт" / ...
//   старше недели → "23.08.25"
//
// Намеренно НЕ показывает одновременно и день, и время — в списке диалогов
// это не нужно, лишний шум; конкретное время видно при открытии чата.
export const formatDialogTimestamp = (iso: string | null | undefined): string => {
    if (!iso) return ""

    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ""

    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

    const diffDays = Math.round((startOfToday.getTime() - startOfDate.getTime()) / 86_400_000)

    if (diffDays === 0) {
        return date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
    }

    if (diffDays === 1) {
        return "Вчера"
    }

    if (diffDays > 1 && diffDays < 7) {
        return date.toLocaleDateString("ru-RU", { weekday: "short" }).replace(/^./, (c) => c.toUpperCase())
    }

    return date.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "2-digit" })
}