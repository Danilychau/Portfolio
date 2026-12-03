import { idpayOnboarding } from "./case-idpay";
import { idpayTopUp } from "./case-idpay-top-up";
import { kantListing } from "./case-kant-listing";
import { mtsMusicPaywall } from "./case-mts-music";
import { mtsMusicPremium } from "./case-mts-music-premium";
import { TELEGRAM_URL } from "./portfolio";
import type { CaseContactsContent, CaseContent, CaseNavContent } from "./types";

/**
 * Боковое меню страницы кейса (Figma 7499:3230).
 * Разделы по умолчанию; кейс может задать свои (CaseContent.sections).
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

/** Контент страниц кейсов: idpay «Онбординг», МТС Музыка «Пейволл», idpay «Пополнение и СБП», МТС Музыка «Вместе с Premium», Кант «Листинг». */
export const caseContents: readonly CaseContent[] = [
  idpayOnboarding,
  mtsMusicPaywall,
  idpayTopUp,
  mtsMusicPremium,
  kantListing,
];

/** Контент кейса по slug. */
export const getCaseContent = (slug: string): CaseContent | undefined =>
  caseContents.find((item) => item.slug === slug);

/** Меню кейса: «← Назад» общее, пункты — свои у кейса или общие caseNav.sections. */
export const getCaseNav = (slug: string): CaseNavContent => ({
  back: caseNav.back,
  sections: getCaseContent(slug)?.sections ?? caseNav.sections,
});
