// Валидация здесь ЗЕРКАЛИТ правила бэка (handlers/update_contact.go,
// handlers/update_me.go) — не заменяет их. Бэк всё равно перепроверит и
// вернёт 400/409 при рассинхроне (например если лимиты на бэке поменяют,
// а тут забудут обновить) — это просто чтобы не гонять запрос за то, что
// и так видно на клиенте без похода на сервер.
//
// Возврат: null — валидно, string — текст ошибки для показа под полем.

export const validateUsername = (value: string): string | null => {
    const trimmed = value.trim()
    if (trimmed === "") return "Укажите имя пользователя"
    if (trimmed.length > 32) return "Слишком длинное имя (макс. 32 символа)"
    return null
}

export const validateBio = (value: string): string | null => {
    // Пустая bio — валидна, это явная очистка (см. UpdateBioHandler на бэке).
    if (value.trim().length > 500) return "Слишком длинное описание (макс. 500 символов)"
    return null
}

// Та же логика, что isValidPhone в handlers/update_contact.go: опциональный
// "+" в начале и 10-15 цифр.
export const validatePhone = (value: string): string | null => {
    const trimmed = value.trim()
    if (trimmed === "") return null // пустой телефон — валидная очистка

    const digits = trimmed.startsWith("+") ? trimmed.slice(1) : trimmed
    if (!/^\d+$/.test(digits)) return "Только цифры и необязательный \"+\" в начале"
    if (digits.length < 10 || digits.length > 15) return "Номер должен содержать 10–15 цифр"
    return null
}

// Бэк ждёт "YYYY-MM-DD" (см. UpdateBirthdayHandler) — <input type="date">
// отдаёт именно такой формат сам, так что тут в основном проверяем
// смысловую валидность (не будущее), а не формат.
export const validateBirthday = (value: string): string | null => {
    const trimmed = value.trim()
    if (trimmed === "") return null // пустая дата — валидная очистка

    const date = new Date(trimmed)
    if (Number.isNaN(date.getTime())) return "Некорректная дата"
    if (date.getTime() > Date.now()) return "Дата рождения не может быть в будущем"
    return null
}