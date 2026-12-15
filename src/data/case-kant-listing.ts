import { kantBeforeAfter } from "./kant-before-after";
import { kantCardGallery } from "./kant-card-gallery";
import { kantChips } from "./kant-chips";
import { phoneScreenSharp } from "./phone-screen";
import type { CaseContent, MockupImage } from "./types";

/** SVG блока «Исследование» из макета. */
const RESEARCH = "/images/cases/kant-listing-research";

/** Экран «Проблемы» под пиксели экрана, до 4K при увеличении. */
const problemScreen = (name: string, alt: string) =>
  phoneScreenSharp(`/images/cases/kant-listing-problem/${name}`, "strip", alt);

/** Экран «Решения» под пиксели экрана, до 4K при увеличении. */
const solutionScreen = (name: string, alt: string) =>
  phoneScreenSharp(`/images/cases/kant-listing-solution/${name}`, "pair", alt);

/**
 * Картинка пункта «Решения»: экспорт ноды из Figma в PNG 3x и WebP @1x–@3x из него.
 * Figma обрезает телефон по подложке — невидимая часть дополнена прозрачностью до 593px.
 */
const solutionPhone = (name: string, alt: string): MockupImage => {
  const base = `/images/cases/kant-listing-solution/${name}`;
  const width = 287; // в макете 286.67, целая ширина — чтобы не мылился

  return {
    src: `${base}@3x.png`,
    webpSrcSet: [1, 2, 3].map((density) => `${base}@${density}x.webp ${width * density}w`).join(", "),
    // До 590px подложка уже 550px, и картинка уменьшается вместе с ней
    sizes: `(min-width: 590px) ${width}px, 53vw`,
    width,
    height: 593,
    alt,
  };
};

/**
 * Кейс «Кант. Редизайн страницы листинга» (Figma 7572:3450).
 * Меню (Figma 7572:3537) — общее, caseNav.sections; блоки добавляем по порядку макета.
 */
export const kantListing: CaseContent = {
  slug: "kant-listing",
  indicatorGradient: "--gradient-indicator-kant",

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

  // Figma 7572:3488
  context: {
    title: "Контекст",
    text: "Каждый день на сайте ищут товары от 15 до 30 тысяч человек, и значительная часть делает это через каталог. То, как устроен листинг, влияет на то, как быстро покупатель найдёт нужный товар.",
  },

  // Figma 7572:3494
  problem: {
    layout: "screens",
    title: "Проблема",
    text: "Пользователям было сложно быстро найти нужный товар на странице листинга и ориентироваться в ней:",
    items: [
      "Сложная навигация затрудняет поиск.",
      "Карточки товаров сливаются друг с другом и рассеивают внимание.",
      "Чтобы воспользоваться фильтрами, приходилось каждый раз уходить в отдельный раздел, и поиск замедлялся.",
    ],
    carousel: {
      label: "Экраны листинга до редизайна",
      slides: [
        { image: problemScreen("screen-1", "Листинг «Распродажа»: карточки товаров без отступов друг от друга") },
        { image: problemScreen("screen-2", "Фильтры на отдельном экране: переключатели и список брендов") },
        { image: problemScreen("screen-3", "Конец листинга: кнопка «Показать ещё» и номера страниц") },
      ],
      caption: "«До»",
    },
  },

  // Figma 7572:3516
  task: {
    layout: "text",
    title: "Задача",
    text: "Переработать страницу листинга, чтобы пользователи быстрее находили нужный товар и легче ориентировались на странице:",
    items: [
      "Упростить навигацию по разделам.",
      "Переработать карточки товаров: сделать их более акцентными.",
      "Вынести популярные фильтры на страницу листинга.",
    ],
  },
  // Figma 7572:3635
  research: {
    layout: "marketplaces",
    title: "Исследование",
    benchmarks: {
      title: "Бенчмарки",
      text: "Чтобы понять, какие решения покупателям уже привычны, я разобрал мобильные листинги других популярных приложений.",
    },
    compared: {
      title: "Что сравнивал:",
      items: [
        { icon: `${RESEARCH}/icon-cards.svg`, text: "Карточки товаров" },
        { icon: `${RESEARCH}/icon-filters.svg`, text: "Фильтры" },
        { icon: `${RESEARCH}/icon-navigation.svg`, text: "Навигацию" },
      ],
    },
    marketplaces: {
      logos: [
        `${RESEARCH}/competitor-1.svg`,
        `${RESEARCH}/competitor-2.svg`,
        `${RESEARCH}/competitor-3.svg`,
        `${RESEARCH}/competitor-4.svg`,
      ],
      text: "Я.Маркет, МегаМаркет, Wildberries, Ozon",
    },
    insights: [
      {
        title: "Наблюдение 1. Карточки читаются как отдельные товары",
        text: "В мобильных листингах конкурентов соседние карточки не сливаются в один блок: у каждой есть собственные поля, а между карточками есть отступы. Видно, где кончается один товар и начинается другой.",
      },
      {
        title: "Наблюдение 2. Фильтры всегда под рукой",
        text: "У конкурентов быстрые фильтры стоят над списком, и покупателю не нужно уходить в отдельный раздел. Особенно это заметно у Wildberries, МегаМаркет, Я.Маркет.",
      },
      {
        title: "Наблюдение 3. Категории крупными чипсами",
        text: "Навигацию по категориям конкуренты показывают крупными чипсами. Этот паттерн покупателям уже знаком.",
      },
    ],
    summary: "Эти паттерны покупателям уже знакомы, поэтому мы взяли их за основу.",
  },

  // Figma 7572:3550
  solution: {
    layout: "blocks",
    title: "Решение",
    comparison: [
      {
        image: solutionScreen("page-before", "Листинг «Распродажа» до редизайна: карточки товаров сливаются друг с другом"),
        caption: "«До»",
        scroll: kantBeforeAfter.before,
      },
      {
        image: solutionScreen(
          "page-after",
          "Новый листинг «Распродажа»: категории чипсами, быстрые фильтры и карточки товаров с отступами",
        ),
        caption: "«После»",
        scroll: kantBeforeAfter.after,
      },
    ],
    comparisonVariant: "medium",
    blocks: [
      {
        title: "Карточка товара",
        text: "Главный элемент листинга: сделал её чище и информативнее: сразу видны фото, цена со скидкой, рассрочка и доступные цвета, галерею можно листать прямо в карточке.",
        card: {
          height: 488,
          image: solutionPhone("card", "Новые карточки товаров: фото, скидка, цена, рассрочка, рейтинг и доступные цвета"),
          top: -137,
          gallery: kantCardGallery,
        },
      },
      {
        title: "Шапка каталога",
        // Неразрывный пробел переносит «над списком» на вторую строку, как в макете
        text: "Категории стали чипсами с иконками, а быстрые фильтры вынесены над\u00a0списком.",
        card: {
          height: 400,
          image: solutionPhone("header-window", "Шапка каталога: категории чипсами с иконками и быстрые фильтры над списком"),
          top: 32,
          chips: kantChips,
        },
      },
      {
        title: "Фильтры",
        text: "Полностью переработал экран фильтров: навёл чистоту и убрал лишнее",
        card: {
          height: 488,
          image: solutionPhone("filters", "Новый экран фильтров: выбранные цвета, цена, переключатели и бренды"),
          top: 32,
        },
      },
      {
        title: "Таббар",
        text: "Обновил нижнюю навигацию: добавил раздел «Избранное» (по инсайту), заменил иконки на новые и убрал логотип из меню.",
        card: {
          height: 122,
          image: {
            ...solutionPhone("tabbar", "Новый таббар: каталог, корзина, избранное и профиль"),
            sizes: "287px", // на мобильном телефон не уменьшается
          },
          top: -503,
          left: 231,
          label: "Новый таббар",
        },
      },
    ],
  },

  // Figma 7572:3527
  result: {
    title: "Результат",
    titleWeight: "medium", // в макете Semibold, по решению — Medium
    lead: "К сожалению, из-за высокой загрузки и новых бизнес-приоритетов задача была перенесена в бэклог\u00a0:(",
  },
};
