import { idpayOnboarding } from "./case-idpay";
import { mtsMusicPaywall } from "./case-mts-music";
import { TELEGRAM_URL } from "./portfolio";
import type { CaseContactsContent, CaseContent, CaseNavContent } from "./types";

/**
 * Боковое меню страницы кейса (Figma 7499:3230).
 * Разделы общие для всех кейсов; порядок — как в макете и на странице.
 */
export const caseNav: CaseNavContent = {
  back: { label: "Назад", href: "/" },
  sections: [
    { id: "product", label: "О продукте" },
    { id: "context", label: "Контекст" },
    { id: "problem", label: "Проблема" },
    { id: "task", label: "Задача" },
    { id: "research", label: "Исследование" },
    { id: "solution", label: "Решение" },
    { id: "result", label: "Результат" },
  ],
};

/** Блок «Контакты» (Figma 7499:3088) — общий для всех кейсов. */
export const caseContacts: CaseContactsContent = {
  text: [
    "Для связи напиши мне в ",
    { text: "Telegram", weight: "medium", href: TELEGRAM_URL },
    " ツ",
  ],
};

/** Контент страниц кейсов: idpay «Онбординг» и МТС Музыка «Пейволл» (в работе). */
export const caseContents: readonly CaseContent[] = [idpayOnboarding, mtsMusicPaywall];
