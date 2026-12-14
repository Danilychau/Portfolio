import type { ProjectWithCard, ProjectWithSite } from "./types";

/**
 * Подчёркнутые названия проектов в описании на главной.
 * href — слово ведёт на сайт, адрес показан в подсказке (GooeyTooltip).
 * image — карточка-превью при наведении (Figma 7610:71702), экспорт фрейма 200×160;
 * с карточкой подсказки нет.
 */
export const projectLinks = {
  idpay: { text: "idpay", href: "https://id-pay.ru" },
  kant: { text: "Кант", href: "https://kant.ru" },
  mts: { text: "МТС Музыка", href: "https://music.mts.ru" },
  impulse: { text: "Impulse", image: "/hover-cards/impulse" },
} satisfies Record<string, ProjectWithSite | ProjectWithCard>;
