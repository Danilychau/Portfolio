import type { CaseContent } from "./types";

/**
 * Кейс «Кант. Редизайн страницы листинга» (Figma 7572:3450).
 * Меню (Figma 7572:3537) — общее, caseNav.sections; блоки добавляем по порядку макета.
 */
export const kantListing: CaseContent = {
  slug: "kant-listing",

  // Figma 7572:3451
  about: {
    title: "Кант. Редизайн страницы листинга",
    date: "Июнь 2025",
    facts: [
      { label: "Роль", value: "Product Designer" },
      { label: "Команда", value: "1 PD, 1 PM" },
      { label: "Срок", value: "2 недели" },
      { label: "Платформа", value: "Мобильная версия сайта" },
    ],
    description:
      "Кант — сеть из 20+ спортивных магазинов с большим ассортиментом в интернет-магазине. Больше 75% трафика приходит с мобильных устройств, а путь покупателя к нужному товару проходит через листинг каталога или поиск.",
    // Figma 7572:3477
    highlights: {
      layout: "photo",
      hero: {
        title: "15–30 тыс.",
        text: "пользователей в день ищут товары на сайте",
        photo: {
          src: "/images/cases/kant-listing-about/hero.png",
          webpSrcSet: "/images/cases/kant-listing-about/hero.webp",
          width: 328,
          height: 184,
          alt: "Двое мужчин в спортивной одежде",
        },
      },
      metrics: [
        { value: "75%+", caption: ["трафика приходит с мобильных"] },
        { value: "+5%", caption: ["главная метрика результата — конверсия в добавление в корзину"] },
      ],
    },
  },
};
