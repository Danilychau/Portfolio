import type { CaseContent } from "./types";

/** Картинки и иконки кейса, экспорт из Figma. */
const ASSETS = "/cases/idpay-top-up";

/**
 * Кейс «idpay. Пополнение счёта и СБП» (Figma 7530:4689).
 * Пока каркас: меню (Figma 7530:4874) и пустые разделы-заглушки.
 * Блоки добавляются по одному, по порядку макета.
 */
export const idpayTopUp: CaseContent = {
  slug: "idpay-top-up",

  // Якоря этого кейса: «О продукте» — #info (в старых кейсах — #product).
  sections: [
    { id: "info", label: "О продукте" },
    { id: "context", label: "Контекст" },
    { id: "problem", label: "Проблема" },
    { id: "task", label: "Задача" },
    { id: "research", label: "Исследование" },
    { id: "solution", label: "Решение" },
    { id: "result", label: "Результат" },
  ],

  // Figma 7530:4691
  about: {
    title: "idpay. Пополнение счёта и СБП",
    date: "Март, 2026",
    facts: [
      { label: "Роль", value: "Senior Product Designer" },
      { label: "Команда", value: "1 PD, 1 PM, 2 DEV" },
      { label: "Срок", value: "2 месяца" },
      { label: "Платформа", value: "iOS, Android" },
    ],
    description:
      "idpay — сервис международных переводов из России в Армению. Я разработал пополнение счёта через СБП: теперь пользователи могут пополнять его с карты любого российского банка.",
    highlights: {
      layout: "phone",
      hero: {
        title: "СБП",
        text: "новый способ пополнения",
        phone: {
          // Figma 7530:4732 img_phone 246.586×501, исходник 2016×4096 → @2x/@3x/@4x
          src: `${ASSETS}/phone@2x.png`,
          srcSet: `${ASSETS}/phone@2x.png 2x, ${ASSETS}/phone@3x.png 3x, ${ASSETS}/phone@4x.png 4x`,
          webpSrcSet: `${ASSETS}/phone@2x.webp 2x, ${ASSETS}/phone@3x.webp 3x, ${ASSETS}/phone@4x.webp 4x`,
          width: 246.586,
          height: 501,
          alt: "Экран перевода в приложении idpay с кнопкой «Пополнить через СБП»",
        },
        // Figma 7530:4733
        account: {
          name: "Счет idpay",
          balanceLabel: "Баланс:",
          balance: "112 579,00 ₽",
          action: "Пополнить через СБП",
        },
      },
      metrics: [
        {
          value: "+16%",
          // Текст как в макете (Figma 7530:4720), включая опечатку «кшелька»
          caption: ["Конверсия в пополнение внутреннего кшелька “счет idpay”"],
        },
        { value: "+4%", caption: ["к Retention в удержание за 30 дней"] },
      ],
      clicks: {
        value: "3",
        unit: "клика",
        caption: "и успешное пополнение прямо внутри приложения",
      },
    },
  },

  // Figma 7530:4751
  context: {
    title: "Контекст",
    text: "Команда продукта хотела, чтобы больше пользователей пополняли счёт и чаще делали переводы. Эти два действия напрямую влияют на ключевые метрики продукта. Чем чаще человек пополняет счёт, тем выше шанс, что он останется с сервисом.",
  },

  // Figma 7530:4757
  problem: {
    layout: "text",
    title: "Проблема",
    text: "Пополнить счёт можно было только через банкомат Совкомбанка. Для пользователей в Армении это невозможно: таких банкоматов там нет. Для пользователей в России это неудобно: нужно найти банкомат и потратить время чтобы прийти к нему.",
  },
};
