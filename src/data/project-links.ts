import type { ProjectWithCard, ProjectWithSite } from "./types";

/**
 * Подчёркнутые названия проектов в описании на главной.
 * site — слово и плашка над ним ведут на сайт (HoverLabel), иконки — экспорт из Figma 7610:71323.
 * image — карточка-превью при наведении (Figma 7610:71702), экспорт фрейма 200×160;
 * с карточкой плашки нет.
 */
export const projectLinks = {
  idpay: { text: "idpay", site: { href: "https://id-pay.ru", icon: "/hover-cards/idpay.svg" } },
  kant: { text: "Кант", site: { href: "https://kant.ru", icon: "/hover-cards/kant.svg" } },
  mts: { text: "МТС Музыка", site: { href: "https://music.mts.ru", icon: "/hover-cards/mts-music.svg" } },
  impulse: { text: "Impulse", image: "/hover-cards/impulse" },
} satisfies Record<string, ProjectWithSite | ProjectWithCard>;
