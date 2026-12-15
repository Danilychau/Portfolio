import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";

import { ScrollProgress } from "@/components/ScrollProgress";
import { SoundProvider } from "@/components/SoundProvider";
import { PRE_ANIM_SCRIPT } from "@/lib/home-intro";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  // Курсив нужен на странице кейса: «+12%», «Рост с 37% до 49%…».
  style: ["normal", "italic"],
});

/**
 * Стрелка «→» из Inter: в наборах next/font/google этого символа нет, и браузер
 * брал её из Arial. Файлы — Google Fonts, Inter с параметром text=→.
 */
const interArrow = localFont({
  variable: "--font-inter-arrow",
  src: [
    { path: "./fonts/inter-arrow.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/inter-arrow-italic.woff2", weight: "100 900", style: "italic" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+2192" }],
  // Без запасного Arial: иначе он встанет в стеке раньше Inter.
  adjustFontFallback: false,
  preload: false,
});

export const metadata: Metadata = {
  title: "Портфолио",
  description: "Сайт-портфолио",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: скрипт интро меняет класс и data-intro у <html> до гидратации.
    <html lang="ru" className={`${inter.variable} ${interArrow.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Прячет части интро главной до первой отрисовки (src/lib/home-intro.ts) */}
        <script dangerouslySetInnerHTML={{ __html: PRE_ANIM_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans text-body">
        <SoundProvider>{children}</SoundProvider>
        <ScrollProgress />
      </body>
    </html>
  );
}
