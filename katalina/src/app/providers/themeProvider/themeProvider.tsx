"use client";

import {
    ThemeProvider as NextThemesProvider,
    type ThemeProviderProps,
} from "next-themes";

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
    return (
        <NextThemesProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            {...props}
        >
            <div className="flex flex-col h-screen w-screen bg-(--katalina-bg) text-white">
                {children}
            </div>
        </NextThemesProvider>
    );
}
