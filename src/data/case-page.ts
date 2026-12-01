import { idpayOnboarding } from "./case-idpay";
import type { CaseContent, CaseNavContent } from "./types";

/**
 * Боковое меню страницы кейса (Figma 7499:3230).
 * Разделы общие для всех кейсов; порядок — как в макете и на странице.
 */
export const caseNav: CaseNavContent = {
  back: { label: "Назад", href: "/" },
  sections: [
    { id: "about", label: "О продукте" },
    { id: "context", label: "Контекст" },
    { id: "problem", label: "Проблема" },
    { id: "task", label: "Задача" },
    { id: "research", label: "Исследование" },
    { id: "solution", label: "Решение" },
    { id: "result", label: "Результат" },
  ],
};

/** Контент страниц кейсов. Пока сверстан только idpay «Онбординг». */
export const caseContents: readonly CaseContent[] = [idpayOnboarding];
