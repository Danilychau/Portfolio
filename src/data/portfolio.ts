import type { CaseStudy, Contacts, Job, Profile, SectionHeading } from "./types";

// Контент перенесён из макета Figma (Portfolio, фрейм «-»).
// Изображения ещё не выгружены: пути ниже — договорённость, файлы нужно положить в public/images/.

export const profile: Profile = {
  name: "Никита Данилычев",
  role: "Product Designer",
  photo: { src: "/images/profile.png", alt: "Никита Данилычев" },
  updatedAt: { year: 2026, month: 11 },
  location: { city: "Москва", timeZone: "Europe/Moscow" },
  experience: {
    value: "3+",
    label: [
      "лет ",
      { text: "в", muted: true },
      " fintech, b2c ",
      { text: "и", muted: true },
      " e-commerce.",
    ],
  },
  // Цвета фрагментов — как в макете: серые служебные слова, тёмные акценты.
  bio: [
    [
      { text: "Был", muted: true },
      " ",
      { text: "ведущим продуктовым дизайнером", weight: "medium" },
      " ",
      { text: "в", muted: true },
      " idpay ",
      { text: "(Совкомбанк)", muted: true },
      " — ",
      { text: "сервисе международных переводов. Отвечал за", muted: true },
      " ",
      { text: "дизайн", weight: "medium" },
      " ",
      { text: "и", muted: true },
      " ",
      { text: "продуктовые метрики роста.", weight: "medium" },
      " ",
      { text: "Раньше работал в", muted: true },
      " Кант ",
      { text: "и", muted: true },
      " МТС Музыка.",
    ],
    [
      { text: "Проектирую своё мобильное приложение", muted: true },
      " ",
      // TODO: ссылка на Impulse — заглушка.
      { text: "Impulse", href: "#" },
      ".",
    ],
  ],
};

// TODO: даты начала и окончания работы — в макете их нет.
export const jobs: Job[] = [
  {
    company: "idpay",
    parent: "Совкомбанк",
    product: "сервис международных переводов",
    role: "Senior Product Designer",
  },
  { company: "Кант", product: "e-commerce", role: "Product Designer" },
  { company: "МТС Музыка", role: "Product Designer" },
];

const screens = (slug: string, alt: string) =>
  [1, 2, 3].map((n) => ({ src: `/images/cases/${slug}-${n}.png`, alt: `${alt}, экран ${n}` }));

// Порядок — как в макете.
// Заголовок секции «Кейсы» (Figma 7475:4395).
export const casesHeading: SectionHeading = {
  label: "Кейсы",
};

export const cases: CaseStudy[] = [
  {
    slug: "idpay-onboarding",
    company: "idpay",
    topic: "Онбординг и идентификация",
    role: "Senior Product Designer",
    date: { year: 2026, month: 9 },
    logo: { src: "/images/logos/idpay.svg", alt: "idpay" },
    result: [
      { text: "+12%", weight: "semibold" },
      " к конверсии в успешную идентификацию",
    ],
    description:
      "Разделил регистрацию и идентификацию, перепроектировал основной флоу идентификации по номеру телефона и спроектировал отдельный сценарий для россиян, живущих в Армении.",
    tags: ["Fintech", "Онбординг", "Идентификация"],
    screens: screens("idpay-onboarding", "idpay. Онбординг и идентификация"),
  },
  {
    slug: "mts-music-paywall",
    company: "МТС Музыка",
    topic: "Пейволл при отмене подписки",
    role: "Product Designer",
    date: { year: 2025, month: 4 },
    logo: { src: "/images/logos/mts-music.svg", alt: "МТС Музыка" },
    result: [
      { text: "−8%", weight: "semibold" },
      " отписок за 2 месяца · ",
      { text: "+₽7 млн", weight: "semibold" },
      " выручки в год",
    ],
    description:
      "Переделал сценарий отмены подписки и добавил paywall с предложением остаться.",
    tags: ["Media", "Монетизация", "Retention"],
    screens: screens("mts-music-paywall", "МТС Музыка. Пейволл при отмене подписки"),
  },
  {
    slug: "idpay-top-up",
    company: "idpay",
    topic: "Пополнение счёта и СБП",
    role: "Senior Product Designer",
    date: { year: 2026, month: 3 },
    logo: { src: "/images/logos/idpay.svg", alt: "idpay" },
    result: [
      { text: "+16%", weight: "semibold" },
      " к конверсии в пополнение · ",
      { text: "+4%", weight: "semibold" },
      " к 30-дневному retention",
    ],
    description:
      "Улучшил путь нового пользователя в idpay: внедрил СБП в переводах, выделил рекомендуемый способ пополнения и добавил fullscreen-экран для первой сессии.",
    tags: ["Fintech", "Платежи", "Retention"],
    screens: screens("idpay-top-up", "idpay. Пополнение счёта и СБП"),
  },
  {
    slug: "mts-music-premium",
    company: "МТС Музыка",
    topic: "Вместе с Premium",
    role: "Product Designer",
    date: { year: 2025, month: 2 },
    logo: { src: "/images/logos/mts-music.svg", alt: "МТС Музыка" },
    result: [
      "Конверсия в подписку: ",
      { text: "2% → 4%", weight: "semibold" },
      " (x2)",
    ],
    description:
      "Переделал страницу подписки МТС Premium. Провёл исследование до и после дизайна и доказал результат A/B-тестом.",
    tags: ["Media", "Конверсия", "A/B-тест"],
    screens: screens("mts-music-premium", "МТС Музыка. Вместе с Premium"),
  },
  {
    slug: "kant-listing",
    company: "Кант",
    topic: "Редизайн страницы листинга",
    role: "Product Designer",
    date: { year: 2025, month: 5 },
    logo: { src: "/images/logos/kant.svg", alt: "Кант" },
    result: [
      { text: "10–20 тыс.", weight: "semibold" },
      " пользователей в день открывают эти экраны",
    ],
    description:
      "Ускорил поиск нужного товара на листинге: упростил навигацию по разделам, вынес популярные фильтры на страницу и разгрузил карточки товаров.",
    tags: ["E-commerce", "Каталог", "A/B-тест"],
    screens: screens("kant-listing", "Кант. Редизайн страницы листинга"),
  },
  {
    slug: "impulse",
    company: "Impulse",
    role: "Product Designer",
    date: "present",
    logo: { src: "/images/logos/impulse.svg", alt: "Impulse" },
    result: ["В процессе"],
    description:
      "Спроектировал сервис с нуля: одна кнопка на главном экране для момента срыва, оценка силы желания и отслеживание прогресса по дням.",
    tags: ["Mobile", "Health", "Личный"],
    screens: screens("impulse", "Impulse"),
  },
  {
    slug: "smart-office",
    company: "Умный офис",
    role: "Product Designer",
    date: { year: 2024, month: 2 },
    logo: { src: "/images/logos/smart-office.svg", alt: "Умный офис" },
    description:
      "Спроектировал сервис для сотрудников компании: бронирование рабочих мест и переговорок, запись на активности.",
    tags: ["Mobile", "B2B", "Личный"],
    screens: screens("smart-office", "Умный офис"),
  },
];

// TODO: настоящие ссылки — пока заглушки.
export const CV_URL = "#";
export const TELEGRAM_URL = "#";
export const LINKEDIN_URL = "#";

// Глифы выгружены из макета (exportAsync узлов 7475:4386, 7475:4388, 7475:4393).
// x/y — положение глифа внутри кнопки 32×32 в Figma (absoluteRenderBounds).
export const contacts: Contacts = {
  cv: {
    label: "CV",
    ariaLabel: "Резюме (CV)",
    href: CV_URL,
    icon: { src: "/images/icons/cv.svg", width: 20, height: 11, x: 6.2060, y: 10.6790 },
  },
  links: [
    {
      label: "Telegram",
      ariaLabel: "Telegram",
      href: TELEGRAM_URL,
      icon: { src: "/images/icons/telegram.svg", width: 17, height: 14, x: 7.2402, y: 9.0300 },
    },
    {
      label: "LinkedIn",
      ariaLabel: "LinkedIn",
      href: LINKEDIN_URL,
      icon: { src: "/images/icons/linkedin.svg", width: 16, height: 16, x: 8.7266, y: 7.4375 },
    },
  ],
};
