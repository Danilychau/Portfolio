import type { Contacts, Job, Profile, SectionHeading } from "./types";

// Контент перенесён из макета Figma (Portfolio, фрейм «-»).

export const profile: Profile = {
  name: "Никита Данилычев",
  role: "Product Designer",
  photo: { src: "/images/profile.png", alt: "Никита Данилычев" },
  updatedAt: { year: 2026, month: 11 },
  location: { city: "Москва", timeZone: "Europe/Moscow", fallback: "Москва, 20:12 (UTC+3)" },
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

// Заголовок секции «Кейсы» (Figma 7475:4395).
export const casesHeading: SectionHeading = {
  label: "Кейсы",
};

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
