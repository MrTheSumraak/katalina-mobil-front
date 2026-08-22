import "./globals.css";
import { QueryProvider } from "./providers/queryProvider/queryProvider";
import { ThemeProvider } from "./providers/themeProvider/themeProvider";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "Katalina",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#14161C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="antialiased overflow-hidden">
        <QueryProvider>
          <ThemeProvider>
            <main className="mx-auto max-w-md w-full h-dvh bg-bg flex flex-col">
              {children}
            </main>
            <Toaster position="bottom-right" />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}