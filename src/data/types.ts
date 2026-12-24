import type { ComponentType, SVGProps } from "react";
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
  /** Курсив, например пояснение «(период за 1 мес)». */
  italic?: boolean;
  /** Фрагмент — ссылка. */
  href?: string;
}

/** Подчёркнутое название проекта в тексте — ссылка на сайт с подсказкой (src/data/project-links.ts). */
export interface ProjectWithSite {
  text: string;
  /** Сайт проекта: в подсказке адрес показан без https://. */
  href: string;
}

/** Подчёркнутое название проекта с карточкой-превью при наведении (ProjectLink). */
export interface ProjectWithCard {
  text: string;
  /** Картинка карточки целиком: путь от public без суффикса, файлы @1x–@4x.webp. */
  image: string;
}

/**
 * Текст с выделениями внутри строки.
 * Обычная строка — text-body основным цветом, объект — фрагмент с выделением
 * или название проекта.
 */
export type RichText = ReadonlyArray<string | RichTextSegment | { project: ProjectWithSite | ProjectWithCard }>;

export interface ImageAsset {
  /** Путь от public, например /images/cases/idpay-onboarding-1.png */
  src: string;
  alt: string;
  /** WebP-версии с описателями ширины (w), заранее уменьшенные под экран — для чёткости. */
  webpSrcSet?: string;
}

/** Строка, в которой по кругу меняется последнее слово. */
export interface RotatingText {
  text: string;
  /** Ровно три слова: на них рассчитана анимация. */
  words: readonly [string, string, string];
}

export interface Profile {
  name: string;
  /** Должности: по кругу сменяют друг друга, при загрузке видна первая. */
  roles: readonly [string, string];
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
  /** «Открыт к предложениям full-time», последнее слово меняется */
  availability: RotatingText;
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
  /**
   * Живая анимация вместо одного из экранов. "onboarding-flow" (первый экран) —
   * флоу регистрации idpay (src/components/OnboardingFlowAnimation.tsx),
   * "app-launch" (первый) — запуск idpay из главного экрана iOS (src/components/AppLaunchAnimation.tsx),
   * "premium-scroll" (второй) — прокрутка страницы МТС Premium (src/components/PremiumScrollAnimation.tsx),
   * "phone-scroll" (первый) — листинг «Канта» прокручивается вместе со страницей (src/components/PhoneScroll.tsx).
   */
  liveScreen?: "onboarding-flow" | "app-launch" | "premium-scroll" | "phone-scroll";
  /** Плашка у курсора при наведении на карточку, например «Скоро». Только для кейсов без своей страницы. */
  cursorLabel?: string;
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
  /** Подложка кнопки уже нарисована в самом SVG. */
  hasBackground?: boolean;
}

export interface ContactLink {
  /** Название сервиса, используется как ключ. */
  label: string;
  /** Подпись для скринридеров. */
  ariaLabel: string;
  /** Текст подсказки при наведении. */
  tooltip: string;
  /** Без адреса — не ссылка: остаётся только вид и ховер. */
  href?: string;
  /** Открывать в новой вкладке. */
  newTab?: boolean;
  /** Без иконки в кнопке показывается label, например «CV». */
  icon?: IconAsset;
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

/* ---------- Страница кейса (src/data/case-page.ts) ---------- */

/** Якорь раздела кейса — id секции на странице и в боковом меню. */
export type CaseSectionId =
  | "product"
  /** «О продукте» в кейсах с новым макетом (idpay «Пополнение и СБП»); у старых — "product". */
  | "info"
  | "context"
  | "problem"
  | "task"
  | "research"
  | "solution"
  | "result";

export interface CaseSectionLink {
  id: CaseSectionId;
  /** Подпись пункта в боковом меню. */
  label: string;
}

/** Боковое меню страницы кейса: «← Назад» и разделы. */
export interface CaseNavContent {
  back: {
    label: string;
    href: string;
  };
  sections: readonly CaseSectionLink[];
}

/**
 * Один вариант картинки мокапа. width/height — размер в макете, CSS px
 * (для растра — размер @1x, файлы лежат в @2x/@3x).
 */
export interface ImageVariant {
  src: string;
  /** Растр: «<file>@2x.png 2x, <file>@3x.png 3x». */
  srcSet?: string;
  /** Те же плотности в WebP — отдаётся браузерам, которые его понимают. */
  webpSrcSet?: string;
  width: number;
  height: number;
}

/**
 * Мокап экрана, выгруженный из Figma: основной вариант — десктоп (sm+),
 * mobile — отдельный кадр из мобильного макета (до 639px).
 */
export interface MockupImage extends ImageVariant {
  alt: string;
  /** Своё значение sizes для srcSet; не задано — его выбирает компонент. */
  sizes?: string;
  mobile?: ImageVariant;
}

/** Строка таблицы «Роль / Команда / Срок / Платформа». */
export interface CaseFact {
  label: string;
  value: string;
}

/** Карточка-метрика: «+12%» и подпись. */
export interface CaseMetric {
  value: string;
  caption: RichText;
}

/** Тёмная карточка с текстом и мокапом экрана. Переносы строк в текстах — «\n», как в макете. */
export interface CaseShowcase {
  title: string;
  text: string;
  image: MockupImage;
  /** Код, который по кругу вводится в ячейки на экране SMS (SmsCodeAnimation). */
  code?: string;
}

/** Сетка карточек idpay «Онбординг» (Figma 7499:3091): четыре карточки, две с экранами. */
export interface CaseAboutShowcaseGrid {
  layout: "showcase";
  /** Большая карточка слева: «Регистрация отделена от идентификации». */
  hero: CaseShowcase;
  /** Две метрики справа сверху: «+12%», «500+». */
  metrics: readonly [CaseMetric, CaseMetric];
  /** Карточка «9 → 3 экрана до входа в приложение». */
  steps: {
    from: string;
    to: string;
    caption: string;
  };
  /** Карточка справа снизу: «Быстрая идентификация». */
  feature: CaseShowcase;
}

/**
 * Сетка карточек МТС Музыки «Пейволл» (Figma 7525:4514): слева тёмная
 * карточка 271×300 с кривой графика, справа две метрики 271×146.
 */
export interface CaseAboutChartGrid {
  layout: "chart";
  /** «Показатель Delta CLV вырос» и подпись под ним. */
  chart: {
    title: string;
    text: string;
  };
  /** Метрики справа сверху вниз: «~₽7 млн», «−8%». */
  metrics: readonly [CaseMetric, CaseMetric];
}

/**
 * Сетка карточек idpay «Пополнение счёта и СБП» (Figma 7530:4717): слева тёмная
 * карточка 271×471 с экраном телефона и плашкой «Счет idpay», справа три метрики.
 */
export interface CaseAboutPhoneGrid {
  layout: "phone";
  /** Карточка «СБП / новый способ пополнения». */
  hero: {
    title: string;
    text: string;
    /** Экран телефона (растр @2x/@3x), карточка обрезает его снизу и справа. */
    phone: MockupImage;
    /** Плашка счёта поверх экрана — UI приложения, сверстана текстом. */
    account: {
      name: string;
      balanceLabel: string;
      balance: string;
      action: string;
    };
  };
  /** Метрики справа сверху: «+16%», «+4%». */
  metrics: readonly [CaseMetric, CaseMetric];
  /** Нижняя карточка: «3» крупно, «клика» мельче и подпись. */
  clicks: {
    value: string;
    unit: string;
    caption: string;
  };
}

/**
 * Сетка карточек МТС Музыки «Вместе с Premium» (Figma 7542:8204): слева чёрная
 * карточка 271×333 с логотипом, справа «A/B» 271×139 и «4 шага» 271×186.
 */
export interface CaseAboutLogoGrid {
  layout: "logo";
  /** «2% → 4%» и подпись под ним. */
  hero: {
    title: string;
    text: string;
  };
  /** Карточка справа сверху: «A/B». */
  test: CaseMetric;
  /** Карточка справа снизу: «4» крупно, «шага» мельче и таймлайн шагов. */
  steps: {
    value: string;
    unit: string;
    items: readonly string[];
  };
}

/**
 * Сетка карточек Кант «Листинг» (Figma 7572:3477): слева тёмная карточка
 * 271×313 с фото, справа метрики 271×142 и 271×163.
 */
export interface CaseAboutPhotoGrid {
  layout: "photo";
  /** «15–30 тыс.», подпись и фото с прозрачным фоном. */
  hero: {
    title: string;
    text: string;
    photo: MockupImage;
  };
  /** Метрики справа сверху вниз: «75%+», «+5%». */
  metrics: readonly [CaseMetric, CaseMetric];
}

/** Блок «О продукте»: шапка, таблица и описание общие, сетка карточек у кейса своя. */
export interface CaseAboutContent {
  title: string;
  /** «Сентябрь 2026» — как в макете, без запятой. */
  date: string;
  facts: readonly CaseFact[];
  description: string;
  /** Сетка карточек под описанием. */
  highlights:
    | CaseAboutShowcaseGrid
    | CaseAboutChartGrid
    | CaseAboutPhoneGrid
    | CaseAboutLogoGrid
    | CaseAboutPhotoGrid;
}

/** Текстовый блок кейса: заголовок с линией (SectionTitle) и абзац. */
export interface CaseTextSection {
  title: string;
  text: string;
}

/** Слайд карусели «Проблема»: экран в мокапе телефона 175×362 и подпись под ним. */
export interface CaseCarouselSlide {
  /** Картинка @2x/@3x (PNG + WebP); width/height — размер в макете. */
  image: MockupImage;
  /** Подпись под экраном — только у части слайдов. Ширина и отступ от экрана — из макета, px. */
  caption?: { text: string; width: number; offset: number };
}

/** Карусель телефонов блока «Проблема» — общая для idpay, МТС Музыки и Канта. */
export interface CaseScreenCarousel {
  /** Подпись области карусели для скринридеров. */
  label: string;
  slides: readonly CaseCarouselSlide[];
  /** Подпись под каруселью по центру: «До». */
  caption?: string;
}

/** Строка таблицы «Воронка потерь». */
export interface CaseFunnelRow {
  reason: string;
  people: string;
  share: string;
}

/** Блок «Проблема» с каруселью и воронкой — idpay (Figma 7499:3281). */
export interface CaseProblemCarouselContent {
  layout?: "carousel";
  title: string;
  /** Заголовок-тезис над абзацем, 14/20 Medium. */
  lead: string;
  text: string;
  carousel: CaseScreenCarousel;
  funnel: {
    title: string;
    /** Шапка: «Причина», «Человек», «Доля от потерь». */
    columns: readonly [string, string, string];
    rows: readonly CaseFunnelRow[];
    /** Итоговая строка: «Итого не дошли до конца 3 246». */
    total: { label: string; people: string };
  };
}

/** Блок «Проблема»: абзац и карусель экранов — МТС Музыка (Figma 7525:4687). */
export interface CaseProblemStripContent {
  layout: "strip";
  title: string;
  text: string;
  carousel: CaseScreenCarousel;
}

/** Блок «Проблема» только из заголовка и абзаца — idpay. Пополнение (Figma 7530:4757). */
export interface CaseProblemTextContent extends CaseTextSection {
  layout: "text";
}

/** Блок «Проблема»: абзац, список и сетка скриншотов 3×2 — МТС Музыка «Вместе с Premium» (Figma 7542:8239). */
export interface CaseProblemGridContent {
  layout: "grid";
  title: string;
  text: string;
  items: readonly string[];
  shots: readonly MockupImage[];
  /** Подпись под сеткой по центру: «До». */
  caption: string;
}

/** Блок «Проблема»: абзац, список и карусель экранов с подписью — Кант (Figma 7572:3494). */
export interface CaseProblemScreensContent {
  layout: "screens";
  title: string;
  text: string;
  items: readonly string[];
  carousel: CaseScreenCarousel;
}

export type CaseProblemContent =
  | CaseProblemCarouselContent
  | CaseProblemStripContent
  | CaseProblemTextContent
  | CaseProblemGridContent
  | CaseProblemScreensContent;

/** Блок «Задача» с подзаголовком и маркированным списком — idpay (Figma 7499:3218). */
export interface CaseTaskLeadContent {
  layout?: "lead";
  title: string;
  /** «Сократить потери на регистрации и идентификации:» */
  lead: string;
  items: readonly string[];
}

/** Блок «Задача»: только маркированный список — МТС Музыка (Figma 7525:4393), idpay. Пополнение (Figma 7530:4865). */
export interface CaseTaskListContent {
  layout: "list";
  title: string;
  items: readonly string[];
  /** Пункты через 8px вместо 12px — idpay. Пополнение (Figma 7530:4870). */
  compact?: boolean;
}

/** Блок «Задача»: абзац, список и строка про метрику — МТС Музыка «Вместе с Premium» (Figma 7542:8229). */
export interface CaseTaskMetricContent {
  layout: "metric";
  title: string;
  text: string;
  items: readonly string[];
  /** «Метрика: …» под списком. */
  metric: string;
}

/** Блок «Задача»: абзац и список, как в «Проблеме» — Кант (Figma 7572:3516). */
export interface CaseTaskTextContent {
  layout: "text";
  title: string;
  text: string;
  items: readonly string[];
}

export type CaseTaskContent =
  | CaseTaskLeadContent
  | CaseTaskListContent
  | CaseTaskMetricContent
  | CaseTaskTextContent;

/** Инсайт интервью: наблюдение и вывод из него (вывод начинается со «→»). */
export interface CaseInsight {
  title: string;
  /** Цитата участника перед наблюдением, «…» в кавычках-ёлочках. */
  quote?: string;
  observation: string;
  conclusion: string;
}

/** Блок «Исследование» idpay (Figma 7499:3008): карточки анализа и вывода, интервью. */
export interface CaseResearchCardsContent {
  layout?: "cards";
  title: string;
  /** Светлая карточка «Конкурентный анализ». */
  analysis: {
    /** Эмодзи в плашке 40×32, декоративный. */
    emoji: string;
    title: string;
    text: RichText;
  };
  /** Тёмная карточка «Вывод» с иконками приложений. */
  conclusion: {
    title: string;
    text: string;
    /**
     * Иконки 20×20 в ряд с наложением — встроенные SVG 21.25×21.25
     * (обводка снаружи), декоративные.
     */
    apps: readonly ComponentType<SVGProps<SVGSVGElement>>[];
  };
  interviews: CaseTextSection;
  insights: readonly CaseInsight[];
  /** Итоговый вывод с маркерным выделением. */
  summary: string;
}

/**
 * Блок «Исследование» МТС Музыки (Figma 7525:4401): две карточки-цифры,
 * абзац об участниках, инсайты и итоговый вывод с маркером.
 */
export interface CaseResearchStatsContent {
  layout: "stats";
  title: string;
  /** Светлая и тёмная карточки-цифры 271×143. */
  stats: readonly [CaseMetric, CaseMetric];
  /** Абзац Medium об участниках исследования. */
  lead: string;
  insights: readonly CaseInsight[];
  /** Итоговый вывод с маркерным выделением. */
  summary: string;
}

/** Инсайт бенчмарка: заголовок, абзац и ряд скриншотов 177.856×165.839. */
export interface CaseBenchmarkInsight {
  title: string;
  text: RichText;
  /** Подпись ряда скриншотов для скринридеров (ряд листается на узких экранах). */
  label: string;
  /** Кадры @2x/@3x (PNG + WebP); width/height — размер кадра в макете. */
  shots: readonly MockupImage[];
}

/**
 * Блок «Исследование» idpay. Пополнение (Figma 7530:4763): бенчмарки,
 * инсайты со скриншотами и итоговый вывод с маркером.
 */
export interface CaseResearchBenchmarksContent {
  layout: "benchmarks";
  title: string;
  benchmarks: { title: string; text: RichText };
  insights: readonly CaseBenchmarkInsight[];
  /** Итоговый вывод с маркерным выделением. */
  summary: string;
}

/**
 * Блок «Исследование» МТС Музыки «Вместе с Premium» (Figma 7542:8278):
 * абзац, карточки «3 формата» и «8 респондентов», инсайты.
 */
export interface CaseResearchRespondentsContent {
  layout: "respondents";
  title: string;
  text: string;
  /** Светлая карточка: «3» и подпись. */
  formats: { value: string; caption: string };
  /** Тёмная карточка: «8», аватары внахлёст, «+5» и подпись. */
  respondents: {
    value: string;
    /** Аватары 28×28 (@4x), декоративные. */
    avatars: readonly string[];
    more: string;
    caption: string;
  };
  insights: readonly CaseTextSection[];
}

/**
 * Блок «Исследование» Канта (Figma 7572:3635): бенчмарки, карточки
 * «Что сравнивал» и маркетплейсы, наблюдения и вывод.
 */
export interface CaseResearchMarketplacesContent {
  layout: "marketplaces";
  title: string;
  benchmarks: CaseTextSection;
  /** Светлая карточка: заголовок и пункты с иконками 16×16 (SVG, декоративные). */
  compared: {
    title: string;
    items: readonly { icon: string; text: string }[];
  };
  /** Тёмная карточка: логотипы внахлёст (SVG 32×32, декоративные) и список названий. */
  marketplaces: { logos: readonly string[]; text: string };
  insights: readonly CaseTextSection[];
  /** Итоговый вывод с маркерным выделением. */
  summary: string;
}

export type CaseResearchContent =
  | CaseResearchCardsContent
  | CaseResearchStatsContent
  | CaseResearchBenchmarksContent
  | CaseResearchRespondentsContent
  | CaseResearchMarketplacesContent;

/**
 * Экран в карточке 550×488 блока «Решение»: видимая часть телефона,
 * экспорт @4x из Figma (уже обрезан карточкой). top — смещение от верха карточки.
 */
export interface CaseSolutionShot {
  src: string;
  alt: string;
  width: number;
  height: number;
  top: number;
  /**
   * Живая анимация вместо картинки: тот же телефон шириной width на том же top,
   * обрезанный низом карточки. src остаётся ключом и запасным экспортом.
   */
  live?: "onboarding-flow" | "onboarding-passcode" | "transfer-sheet" | "phone-number";
}

/** Этап решения: заголовок, подзаголовок и экраны. */
export interface CaseSolutionStep {
  title: string;
  text: string;
  shots: readonly CaseSolutionShot[];
  /** Дополнение после экранов (Этап 3): абзац и экран с подписью. */
  note?: {
    text: string;
    shot: CaseSolutionShot;
    caption: string;
  };
}

/** Блок «Решение: три этапа» idpay (Figma 7499:3243). */
export interface CaseSolutionStepsContent {
  layout?: "steps";
  title: string;
  steps: readonly CaseSolutionStep[];
}

/**
 * Блок «Решение» МТС Музыки (Figma 7525:4439): подзаголовок и абзац,
 * экран нового пейвола в карточке 550×657 с подписью и карточка 550×246
 * с пояснением слева и нижним куском того же экрана справа.
 */
export interface CaseSolutionPaywallContent {
  layout: "paywall";
  title: string;
  /** «Пейволл при отмене подписки» */
  subtitle: string;
  text: RichText;
  /** Экран целиком (телефон в рамке), 287×592. */
  screen: MockupImage;
  /** «Новый пейвол» */
  caption: string;
  /** Карточка с обрезанным экраном: «Все условия под кнопкой» + пояснение. */
  detail: CaseTextSection;
}

/** Один экран сравнения «До / Сейчас»: телефон в карточке и подпись под ней. */
export interface BeforeAfterShot {
  image: MockupImage;
  /** ««До»», ««Сейчас»» */
  caption: string;
  /** Длинный экран, который прокручивается внутри телефона поверх image. */
  scroll?: ScreenScroll;
}

/** Длинный экран внутри телефона: одним файлом или нарезанный на куски. */
export type ScreenScroll = SingleScreenScroll | SlicedScreenScroll;

/**
 * Длинный экран, нарезанный по высоте (лимиты декодирования мобильного Safari), со своим мокапом:
 * статус-бар и таб-бар — в самом мокапе, страница видна в вырезанном окне.
 */
export interface SlicedScreenScroll {
  /** Мокап 1985×4096 с вырезанным окном. */
  frame: { src: string; srcSet: string };
  /** Куски страницы сверху вниз и их размеры, px файла. */
  slices: readonly { src: string; width: number; height: number }[];
  /** Вектор поверх страницы: место и размер, pt. */
  overlays?: readonly { src: string; x: number; y: number; width: number; height: number }[];
  /** Ширина страницы в макете, pt. */
  pageWidth: number;
  /** Страница на сайте, CSS px: чётная ширина (телефон 224px, страница по центру) и отступ от верха телефона. */
  width: number;
  top: number;
  /** Низ окна — верх таб-бара, px мокапа. */
  windowBottom: number;
  /** До какого места страницы докручивать, pt. */
  contentBottom: number;
}

/** Скриншот экрана целиком (375pt по ширине) и запас под ним, pt — если его нет в самом файле. */
export interface SingleScreenScroll {
  src: string;
  bottomSpace?: number;
  /** Низ кнопки в hero, pt от верха экрана: когда она уходит под шапку «МТС Premium», шапка появляется. */
  heroButtonBottom?: number;
}

/** Пара экранов для сравнения: слева — как было, справа — как стало. */
export type BeforeAfterPair = readonly [before: BeforeAfterShot, after: BeforeAfterShot];

/** Отступ подписей и положение телефонов в сравнении — по макету кейса. */
export type BeforeAfterVariant = "default" | "compact" | "medium";

/**
 * Блок «Решение» idpay. Пополнение (Figma 7530:4801).
 * «1. Структура страницы»: заголовок, абзац и пара «До / Сейчас»,
 * затем абзац про шторку выбора способа оплаты и вторая пара.
 */
export interface CaseSolutionRedesignContent {
  layout: "redesign";
  title: string;
  structure: {
    title: string;
    text: RichText;
    comparison: BeforeAfterPair;
    /** «Шторка выбора способа оплаты…» и её «До / Сейчас». */
    sheet: { text: RichText; comparison: BeforeAfterPair };
  };
  /** «2. СБП»: онбординг, абзац про три шага, «Выбор банка», «Ввод суммы» и экран успеха. */
  sbp: {
    title: string;
    text: RichText;
    /** «Fullscreen»: телефон выступает вверх за рамку карточки. */
    onboarding: PhoneCardShot;
    stepsText: RichText;
    steps: readonly PhoneCardShot[];
    /** Карточка «Что дальше»: текст слева, справа телефон, обрезанный рамкой. */
    success: {
      title: string;
      text: string;
      image: MockupImage;
      caption: string;
    };
  };
}

/**
 * Телефон в карточке 550×488 (Figma 7530:4833) или 550×400 (7542:8331): по центру, top — смещение
 * от верха карточки в px (отрицательное — телефон выступает за рамку).
 */
export interface PhoneCardShot {
  image: MockupImage;
  top: number;
  caption?: string;
  /** Список, который прокручивается внутри экрана поверх image. */
  scrollList?: PhoneScrollList;
  /** Суммы, которые вводятся в поле поверх image. */
  amountInput?: PhoneAmountInput;
  /** Карточки карусели, которая сама листается внутри экрана поверх image. */
  carousel?: readonly PhoneCarouselCard[];
}

/** Карточка карусели внутри экрана: квадратный экспорт 292×292 @3x. */
export interface PhoneCarouselCard {
  src: string;
  alt: string;
}

/** Суммы, которые по кругу набираются и стираются в поле. Только цифры, без пробелов и ₽. */
export type PhoneAmountInput = readonly string[];

/**
 * Прокручиваемый список поверх статичного экрана. left, top, width — CSS-проценты
 * от ШИРИНЫ телефона (top тоже), поэтому список держится за телефон на любой ширине.
 */
export interface PhoneScrollList {
  image: MockupImage;
  left: string;
  top: string;
  width: string;
}

/**
 * Подложка 550px с обрезанным телефоном, Кант (Figma 7572:3569, 7575:3985).
 * Все размеры — px макета; на узких экранах карточка уменьшается целиком.
 */
export interface ScaledCardContent {
  height: number;
  image: MockupImage;
  /** Смещение картинки от верха подложки; отрицательное — верх обрезан. */
  top: number;
  /** Смещение картинки от левого края с sm; не задано — по центру. */
  left?: number;
  /** Подпись внутри подложки, слева вверху; до sm скрыта. */
  label?: string;
  /** Фото, которые сами листаются в карточке товара поверх image. */
  gallery?: CardGalleryContent;
  /** Строка чипсов, которая сама скроллится под image: в картинке прозрачное окно. */
  chips?: ChipsScrollContent;
}

/** Горизонтальный скролл чипсов (ChipsScroll). Размеры — px картинки телефона. */
export interface ChipsScrollContent {
  /** Вся строка одной картинкой. */
  strip: { src: string; srcSet: string; sizes: string; width: number; height: number };
  screen: { width: number; height: number };
  window: { left: number; top: number; width: number; height: number };
  /** Отступ первого чипса слева и последнего — справа от края window. */
  inset: number;
}

/** Галерея в карточке товара (CardGallery). Размеры — px исходника экрана; dots — от угла window. */
export interface CardGalleryContent {
  /** Ровно три фото: на них рассчитана анимация .card-gallery. */
  photos: readonly [CardGalleryPhoto, CardGalleryPhoto, CardGalleryPhoto];
  sizes: string;
  /** Неподвижный слой поверх фото, размером с window. */
  controls: string;
  screen: { width: number; height: number };
  window: { left: number; top: number; width: number; height: number; radius: number };
  dots: { left: number; top: number; width: number; height: number; step: number };
}

export interface CardGalleryPhoto {
  src: string;
  srcSet: string;
}

/** Блок «Решение» МТС Музыки «Вместе с Premium» (Figma 7542:8313) и Канта (7572:3550): «До / Сейчас» и пункты с экранами. */
export interface CaseSolutionBlocksContent {
  layout: "blocks";
  title: string;
  comparison: BeforeAfterPair;
  /** По умолчанию compact. */
  comparisonVariant?: BeforeAfterVariant;
  /** Пункт: заголовок, текст и карточки 550×400 с обрезанным телефоном (shots) или подложка своей высоты (card). */
  blocks: ReadonlyArray<CaseTextSection & ({ shots: readonly PhoneCardShot[] } | { card: ScaledCardContent })>;
}

export type CaseSolutionContent =
  | CaseSolutionStepsContent
  | CaseSolutionPaywallContent
  | CaseSolutionRedesignContent
  | CaseSolutionBlocksContent;

/** Блок «Результат» (Figma 7499:3077): подзаголовок и показатели с выделенными числами. */
export interface CaseResultContent {
  title: string;
  /** Начертание заголовка: у idpay Semibold (по умолчанию), у МТС Музыки (7525:4460) — Medium. */
  titleWeight?: "medium" | "semibold";
  /** «После запуска:» или весь текст блока, если показателей нет. */
  lead: string;
  /**
   * Показатели; числа — сегменты weight: "medium" (в блоке — 15/20 Medium).
   * У Канта (Figma 7572:3527) их нет.
   */
  items?: readonly RichText[];
}

/**
 * Блок «Контакты» в конце страницы кейса (Figma 7599:3163):
 * короткая линия 64×1, строка текста и кнопка Telegram.
 */
export interface CaseContactsContent {
  text: string;
  /** Та же ссылка, что в шапке главной. */
  link: ContactLink;
}

/**
 * Контент внутренней страницы кейса. Блоки необязательные: кейс верстается
 * по одному блоку, ещё не сверстанный блок на странице не выводится.
 * Ссылки на Figma — узлы кейса idpay «Онбординг».
 */
export interface CaseContent {
  /** slug из src/data/cases.ts */
  slug: string;
  /**
   * Пункты бокового меню и порядок разделов на странице. Не задано —
   * общий список caseNav.sections (src/data/case-page.ts).
   */
  sections?: readonly CaseSectionLink[];
  /** Между первым и вторым разделом 40px вместо 56px — МТС Музыка «Вместе с Premium» (Figma 7542:8175). */
  tightFirstGap?: boolean;
  /** Блок «О продукте» (Figma 7499:3091). */
  about?: CaseAboutContent;
  /** Блок «Контекст» (Figma 7499:3002). */
  context?: CaseTextSection;
  /** Блок «Проблема» (Figma 7499:3281). */
  problem?: CaseProblemContent;
  /** Блок «Задача» (Figma 7499:3218). */
  task?: CaseTaskContent;
  /** Блок «Исследование» (Figma 7499:3008). */
  research?: CaseResearchContent;
  /** Блок «Решение: три этапа» (Figma 7499:3243). */
  solution?: CaseSolutionContent;
  /** Блок «Результат» (Figma 7499:3077). */
  result?: CaseResultContent;
}
