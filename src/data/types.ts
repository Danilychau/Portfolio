import type { LucideIcon } from "lucide-react";

export interface Project {
  slug: string;
  title: string;
  description: string;
  image?: string;
  tags: string[];
  url?: string;
  repoUrl?: string;
}

export interface Skill {
  name: string;
  category?: string;
}

/* ---------- Портфолио (src/data/portfolio.ts) ---------- */

/** Месяц и год. month: 1–12. */
export interface MonthYear {
  year: number;
  month: number;
}

/** Дата кейса: конкретный месяц или «Сейчас». */
export type CaseDate = MonthYear | "present";

/** Фрагмент текста с выделением. */
export interface RichTextSegment {
  text: string;
  /** Выделение начертанием: medium → text-body-medium, semibold → text-body-semibold. */
  weight?: "medium" | "semibold";
  /** Второстепенный цвет (text-muted). */
  muted?: boolean;
  /** Фрагмент — ссылка. */
  href?: string;
}

/**
 * Текст с выделениями внутри строки.
 * Обычная строка — text-body основным цветом, объект — фрагмент с выделением.
 */
export type RichText = ReadonlyArray<string | RichTextSegment>;

export interface ImageAsset {
  /** Путь от public, например /images/cases/idpay-onboarding-1.png */
  src: string;
  alt: string;
}

export interface Profile {
  name: string;
  role: string;
  photo: ImageAsset;
  /** «Обновлено ноябрь, 2026» */
  updatedAt: MonthYear;
  location: {
    city: string;
    /** IANA-зона для живых часов, например Europe/Moscow */
    timeZone: string;
    /** Строка футера из макета — показывается до гидратации и без JS. */
    fallback: string;
  };
  /** «3+ лет в fintech, b2c и e-commerce.» */
  experience: {
    value: string;
    label: RichText;
  };
  /** Абзацы о себе. */
  bio: RichText[];
}

export interface Job {
  company: string;
  /** Чем является компания или продукт, например «сервис международных переводов» */
  product?: string;
  /** Головная компания, например «Совкомбанк» для idpay */
  parent?: string;
  role: string;
  start?: MonthYear;
  /** Не указан — работа в процессе. */
  end?: MonthYear;
}

export interface CaseStudy {
  slug: string;
  /** Компания или продукт: «idpay», «МТС Музыка», «Impulse» */
  company: string;
  /** Тема кейса после точки: «Онбординг и идентификация». Нет — показывается только company. */
  topic?: string;
  role: string;
  date: CaseDate;
  /** Иконка компании рядом с заголовком. */
  logo?: CaseLogo;
  /** Строка с результатом: «+12% к конверсии…». У части кейсов нет. */
  result?: RichText;
  /** Описание кейса. У части кейсов нет. */
  description?: string;
  tags: string[];
  /** Экраны в мокапах телефонов — ровно три на кейс. */
  screens: CaseScreens;
  /**
   * Отступ от экранов до текста, px. В макете он разный: 16 у idpay
   * «Онбординг», 20 у большинства кейсов, 32 у «Умного офиса». По умолчанию 16.
   */
  screensGap?: 16 | 20 | 32;
}

/**
 * Экран кейса — оригинал заливки из Figma в 4K (1985×4096).
 * Файлы: <base>.png (без потерь) и <base>.webp (q95).
 */
export interface CaseScreen {
  /** Путь от public без суффикса и расширения, например /images/cases/idpay-onboarding-1 */
  base: string;
  alt: string;
}

/**
 * Логотип кейса 40×40. Обычно один SVG-файл. Если в макете он собран
 * из слоёв (подложка с внешней обводкой + растровый значок), заданы outset и icon.
 */
export interface CaseLogo extends ImageAsset {
  /** Подложка с обводкой OUTSIDE: файл больше 40×40 на outset px с каждой стороны. */
  outset?: number;
  /** Растровый значок поверх подложки, файлы <base>@2x.png и <base>@3x.png. */
  icon?: {
    base: string;
    /** Положение и размер значка внутри 40×40, px — как в макете. */
    x: number;
    y: number;
    size: number;
  };
}

/** Три экрана кейса в ряд. */
export type CaseScreens = readonly [CaseScreen, CaseScreen, CaseScreen];

/**
 * SVG-глиф, выгруженный из макета, и его место внутри кнопки.
 * width/height — размер SVG-файла, x/y — координаты глифа в кнопке 32×32 из Figma.
 */
export interface IconAsset {
  /** Путь от public, например /images/icons/telegram.svg */
  src: string;
  width: number;
  height: number;
  x: number;
  y: number;
}

export interface ContactLink {
  /** Название сервиса, используется как ключ. */
  label: string;
  /** Подпись для скринридеров. */
  ariaLabel: string;
  href: string;
  icon: IconAsset;
}

export interface Contacts {
  cv: ContactLink;
  links: ContactLink[];
}

/** Цветовой токен для страницы /styleguide. */
export interface ColorToken {
  name: string;
  /** Tailwind-класс, которым красится плашка. */
  className: string;
  /** Значение из Figma, с ним сверяется вычисленный цвет. */
  figmaValue: string;
  usage: string;
  /** false — значение не сравнивается автоматически (например, градиент). */
  compare: boolean;
}

/** Текстовый стиль для страницы /styleguide. */
export interface TextToken {
  name: string;
  className: string;
  figma: {
    font: string;
    weight: number;
    size: number;
    lineHeight: number;
    letterSpacingPercent: number;
  };
  usage: string;
  sample: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

/** Заголовок секции «Кейсы» (стрелка — SVG из макета). */
export interface SectionHeading {
  label: string;
}
