import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";

import { SoundProvider } from "@/components/SoundProvider";
import { PRE_ANIM_SCRIPT } from "@/lib/home-intro";
import { SPLASH_SCRIPT } from "@/lib/splash";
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

const ICON_VERSION = 2;

export const metadata: Metadata = {
  title: "danilychau-design",
  description: "Сайт-портфолио",
  // Скругление вшито в файлы (исходник — src/assets/favicon-source.png).
  // Меняешь иконку — подними версию, иначе браузер покажет старую из кэша.
  icons: {
    icon: [
      { url: `/favicon.ico?v=${ICON_VERSION}`, sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: `/favicon-32x32.png?v=${ICON_VERSION}`, sizes: "32x32", type: "image/png" },
      { url: `/favicon-48x48.png?v=${ICON_VERSION}`, sizes: "48x48", type: "image/png" },
      { url: `/favicon-192x192.png?v=${ICON_VERSION}`, sizes: "192x192", type: "image/png" },
    ],
    // Квадратная и непрозрачная: iOS закругляет углы сама.
    apple: { url: `/apple-touch-icon.png?v=${ICON_VERSION}`, sizes: "180x180", type: "image/png" },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: скрипт интро меняет класс и data-intro у <html> до гидратации.
    <html lang="ru" className={`${inter.variable} ${interArrow.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Прячет части интро главной до первой отрисовки (src/lib/home-intro.ts) */}
        <script dangerouslySetInnerHTML={{ __html: PRE_ANIM_SCRIPT + SPLASH_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans text-body">
        <SoundProvider>{children}</SoundProvider>
      </body>
    </html>
  );
}
