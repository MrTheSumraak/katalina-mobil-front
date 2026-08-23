"use client";

interface ILoader {
    /** px размер спиннера */
    size?: number;
    /** подпись под спиннером */
    label?: string;
    /** растянуть на весь родительский контейнер и отцентрировать */
    fullHeight?: boolean;
    className?: string;
}

/**
 * Единый лоадер для всего приложения — три пульсирующие точки в цветах
 * бренда. Используется вместо разрозненных "Загрузка..." текстов.
 */
export const Loader = ({ size = 8, label, fullHeight = true, className = "" }: ILoader) => {
    return (
        <div
            className={`flex flex-col items-center justify-center gap-3 ${fullHeight ? "flex-1 w-full h-full" : ""} ${className}`}
        >
            <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((i) => (
                    <span
                        key={i}
                        className="rounded-full bg-linear-to-br from-[#7c3aed] to-[#4f46e5] animate-bounce"
                        style={{
                            width: size,
                            height: size,
                            animationDelay: `${i * 0.15}s`,
                            animationDuration: "0.9s",
                        }}
                    />
                ))}
            </div>
            {label && <p className="text-xs text-text-muted animate-pulse">{label}</p>}
        </div>
    );
};

/** Маленький инлайн-спиннер — для кнопок ("Войти...", "Отправка...") */
export const InlineSpinner = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
    <span
        className={`inline-block rounded-full border-2 border-white/30 border-t-white animate-spin ${className}`}
        style={{ width: size, height: size }}
    />
);

export default Loader;
