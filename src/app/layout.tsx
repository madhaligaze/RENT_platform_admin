import "./globals.css";
import type { Metadata, Viewport } from "next";
import { fontVars } from "./fonts";

// Админка целиком за авторизацией и читает сессию на каждом запросе.
export const instant = false;

export const metadata: Metadata = {
  // Вкладка называет раздел и ничего больше, без хвоста с названием кабинета.
  title: { default: "Личный кабинет", template: "%s" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#e8e7e2", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function AdminRootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={fontVars}>
      <body className="bg-paper">{children}</body>
    </html>
  );
}
