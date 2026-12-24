import { projectLinks } from "./project-links";
import type { ContactLink, Contacts, Job, Profile, SectionHeading } from "./types";

// Контент перенесён из макета Figma (Portfolio, фрейм «-»).

export const profile: Profile = {
  name: "Никита Данилычев",
  roles: ["Product Designer", "Design Engineer"],
  // Мини-аватар 18×18: кадр из Figma (фото 125%, лицо по центру), исходник 1633px;
  // @1x–@4x уменьшены заранее (lanczos3, WebP без потерь), PNG @4x — для браузеров без WebP.
  photo: {
    src: "/images/intro/avatar@4x.png",
    webpSrcSet: [
      "/images/intro/avatar@1x.webp 18w",
      "/images/intro/avatar@2x.webp 36w",
      "/images/intro/avatar@3x.webp 54w",
      "/images/intro/avatar@4x.webp 72w",
      "/images/intro/avatar-4k.webp 1633w",
    ].join(", "),
    alt: "Никита Данилычев",
  },
  updatedAt: { year: 2026, month: 12 },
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
  // Весь текст приглушён, тёмные — только ссылки.
  bio: [
    [
      { text: "Был", muted: true },
      " ",
      { text: "ведущим продуктовым дизайнером", muted: true },
      " ",
      { text: "в", muted: true },
      " ",
      { project: projectLinks.idpay },
      " ",
      { text: "(Совкомбанк)", muted: true },
      " ",
      { text: "—", muted: true },
      " ",
      { text: "сервисе международных переводов. Отвечал за", muted: true },
      " ",
      { text: "дизайн", muted: true },
      " ",
      { text: "и", muted: true },
      " ",
      { text: "продуктовые метрики роста.", muted: true },
      " ",
      { text: "Раньше работал в", muted: true },
      " ",
      { project: projectLinks.mts },
      " ",
      { text: "и", muted: true },
      " ",
      { project: projectLinks.kant },
      ".",
    ],
    [
      { text: "Проектирую своё мобильное приложение", muted: true },
      " ",
      { project: projectLinks.impulse },
      ".",
    ],
  ],
  availability: {
    text: "Открыт к предложениям",
    words: ["full-time", "part-time", "project-based"],
  },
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

/** Название счётчика прогресса скролла для скринридеров. */
export const scrollProgressLabel = "Прогресс прокрутки страницы";

export const CV_URL = "https://drive.google.com/file/d/1PbFtbbtvTzbVrXPqF49G9wqwJMCbA5Rx/view?usp=sharing";
export const TELEGRAM_URL = "https://t.me/Danilychau";

// Чтобы вернуть LinkedIn: вставить ссылку в linkedinUrl и поставить showLinkedIn = true
export const showLinkedIn: boolean = false;
export const linkedinUrl: string = "";

// Иконки выгружены из макета (Figma 7580:2998 и 7580:3002).
// x/y — положение иконки внутри кнопки 32×32.
// telegramLink — ещё и в «Контактах» в конце кейсов.
export const telegramLink: ContactLink = {
  label: "Telegram",
  ariaLabel: "Telegram",
  tooltip: "Telegram",
  href: TELEGRAM_URL,
  icon: { src: "/images/intro/telegram.svg", width: 16.0596, height: 13.9395, x: 7.24, y: 9.03 },
};

const linkedinLink: ContactLink = {
  label: "LinkedIn",
  ariaLabel: "LinkedIn",
  tooltip: "LinkedIn",
  // Без адреса иконка не кликается, работает только ховер.
  href: linkedinUrl || undefined,
  icon: { src: "/images/intro/linkedin.svg", width: 32, height: 32, x: 0, y: 0, hasBackground: true },
};

export const contacts: Contacts = {
  cv: {
    label: "CV",
    ariaLabel: "Резюме (CV)",
    tooltip: "Резюме",
    href: CV_URL,
    newTab: true,
  },
  links: [
    telegramLink,
    ...(showLinkedIn ? [linkedinLink] : []),
  ],
};
