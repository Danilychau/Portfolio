# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Проект: Сайт-портфолио

@AGENTS.md

## Стек и инструменты
- Фреймворк: Next.js 16 (App Router), React 19, TypeScript
- Стили: Tailwind CSS v4
- Анимации: Framer Motion (использовать аккуратно и плавно)
- Иконки: Lucide React

Next.js 16 отличается от того, что может быть в памяти модели (см. AGENTS.md): перед использованием API сверяться с документацией в `node_modules/next/dist/docs/`. В `next.config.ts` включены `cacheComponents` и `partialPrefetching`, Tailwind подключён через загрузчик `@tailwindcss/turbopack`.

## Команды
- `npm run dev` — dev-сервер (http://localhost:3000)
- `npm run build` — продакшн-сборка (также проверяет типы)
- `npm run lint` — ESLint

Тестов в проекте пока нет.

## Архитектура
- `src/app/` — маршруты App Router (`layout.tsx`, `page.tsx`, `globals.css`). Шрифты подключаются через `next/font` в `layout.tsx` и передаются в CSS как переменные.
- `src/components/` — UI-компоненты и секции страницы.
- `public/images/` — изображения (превью проектов, фото); в данных ссылаться как `/images/...`.
- `src/data/` — весь статический контент: `projects.ts`, `skills.ts`, `socials.ts`. Типы — в `src/data/types.ts` (иконки соцсетей — компоненты `LucideIcon`). Компоненты импортируют данные отсюда, контент не пишется внутри JSX.
- Дизайн-токены: в Tailwind v4 нет `tailwind.config.ts` — цвета, шрифты, скругления и т.д. объявляются в `src/app/globals.css` (CSS-переменные в `:root` + блок `@theme inline`), после чего доступны как утилиты (`bg-background`, `font-sans` и т.п.).
- Импорты через алиас `@/*` → `src/*`.

## Правила верстки по макетам Figma
- Строго соблюдать отступы, размеры шрифтов, цвета и скругления из макета.
- Сначала выносить все цвета и шрифты в дизайн-токены (`@theme` в `src/app/globals.css`), не хардкодить цвета в компонентах.
- Верстать адаптивно: Mobile First, проверять брейкпоинты `sm`, `md`, `lg`, `xl`.
- Весь статический контент (список проектов, навыки, ссылки на соцсети) хранить в отдельных файлах данных в папке `src/data/`, а не внутри JSX-компонентов.

## Рабочий процесс
- Перед созданием новой секции или компонента сначала предложить краткий план.
- Не использовать `any` в TypeScript.
- После каждого изменения проверять сборку командой `npm run build` и исправлять все ошибки линтера и типов.
