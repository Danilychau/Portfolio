import type { CaseContent } from "./types";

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
};
