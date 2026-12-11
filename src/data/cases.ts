import type { CaseScreens, CaseStudy } from "./types";

/** Три экрана кейса: /images/cases/<slug>-1..3.{png,webp} (4K), alt — «<alt>, экран N». */
const screens = (slug: string, alt: string): CaseScreens => [
  { base: `/images/cases/${slug}-1`, alt: `${alt}, экран 1` },
  { base: `/images/cases/${slug}-2`, alt: `${alt}, экран 2` },
  { base: `/images/cases/${slug}-3`, alt: `${alt}, экран 3` },
];

// Кейсы в порядке макета. Пока подключён только первый — остальные добавляем по одному, сверяя с Figma.
export const cases: CaseStudy[] = [
  // Figma 7475:4399
  {
    slug: "idpay-onboarding",
    company: "idpay",
    topic: "Онбординг и идентификация",
    role: "Senior Product Designer",
    date: { year: 2026, month: 9 },
    logo: { src: "/images/logos/idpay.svg", alt: "Логотип idpay" },
    result: [
      { text: "+12%", weight: "semibold" },
      " к конверсии в успешную идентификацию",
    ],
    description:
      "Разделил регистрацию и идентификацию, перепроектировал основной флоу идентификации по номеру телефона и спроектировал отдельный сценарий для россиян, живущих в Армении.",
    tags: ["Fintech", "Онбординг", "Идентификация"],
    screens: screens("idpay-onboarding", "Экраны онбординга idpay"),
    liveScreen: "onboarding-flow",
  },
  // Figma 7475:4425
  {
    slug: "mts-music-paywall",
    company: "МТС Музыка",
    topic: "Пейволл при отмене подписки",
    role: "Product Designer",
    date: { year: 2025, month: 4 },
    logo: { src: "/images/logos/mts-music.svg", alt: "Логотип МТС Музыки" },
    // Начертания фрагментов — как в макете, включая полужирные пробелы.
    result: [
      { text: "−8% ", weight: "semibold" },
      "отписок за 2 месяца",
      { text: " ", weight: "semibold" },
      "·",
      { text: " +₽7 млн ", weight: "semibold" },
      "выручки в год",
    ],
    description: "Переделал сценарий отмены подписки и добавил paywall с предложением остаться.",
    tags: ["Media", "Монетизация", "Retention"],
    screens: screens("mts-music-paywall", "Экраны пейволла МТС Музыки"),
    screensGap: 20,
  },
  // Figma 7475:4451
  {
    slug: "idpay-top-up",
    company: "idpay",
    topic: "Пополнение счёта и СБП",
    role: "Senior Product Designer",
    date: { year: 2026, month: 3 },
    logo: { src: "/images/logos/idpay.svg", alt: "Логотип idpay" },
    // Начертания фрагментов — как в макете.
    result: [
      { text: "+16% ", weight: "semibold" },
      "к конверсии в пополнение ·",
      { text: " +4% ", weight: "semibold" },
      "к 30-дневному retention",
    ],
    description:
      "Улучшил путь нового пользователя в idpay: внедрил СБП в переводах, выделил рекомендуемый способ пополнения и добавил fullscreen-экран для первой сессии.",
    tags: ["Fintech", "Платежи", "Retention"],
    screens: screens("idpay-top-up", "Экраны пополнения счёта и СБП в idpay"),
    screensGap: 20,
    // Первый экран — запуск idpay из главного экрана iOS → splash → fullscreen СБП (Figma 2468:17112).
    liveScreen: "app-launch",
  },
  // Figma 7475:4477
  {
    slug: "mts-music-premium",
    company: "МТС Музыка",
    topic: "Вместе с Premium",
    role: "Product Designer",
    date: { year: 2025, month: 2 },
    logo: { src: "/images/logos/mts-music.svg", alt: "Логотип МТС Музыки" },
    // Начертания фрагментов — как в макете.
    result: [
      "Конверсия в подписку:",
      { text: " 2% → 4% ", weight: "semibold" },
      "(x2)",
    ],
    description:
      "Переделал страницу подписки МТС Premium. Провёл исследование до и после дизайна и доказал результат A/B-тестом.",
    tags: ["Media", "Конверсия", "A/B-тест"],
    // Первый и второй экраны поменяны местами.
    screens: (([first, second, third]) => [second, first, third] as const)(
      screens("mts-music-premium", "Экраны подписки МТС Premium"),
    ),
    screensGap: 20,
    // Второй экран — страница МТС Premium прокручивается внутри мокапа (Figma 2491:19443).
    liveScreen: "premium-scroll",
  },
  // Figma 7475:4503
  {
    slug: "kant-listing",
    company: "Кант",
    topic: "Редизайн страницы листинга",
    role: "Product Designer",
    date: { year: 2025, month: 5 },
    logo: { src: "/images/logos/kant.svg", alt: "Логотип Кант" },
    result: [
      { text: "10–20 тыс.", weight: "semibold" },
      " пользователей в день открывают эти экраны",
    ],
    description:
      "Ускорил поиск нужного товара на листинге: упростил навигацию по разделам, вынес популярные фильтры на страницу и разгрузил карточки товаров.",
    tags: ["E-commerce", "Каталог", "A/B-тест"],
    screens: screens("kant-listing", "Экраны листинга Кант"),
    screensGap: 20,
  },
  // Figma 7475:4527
  {
    slug: "impulse",
    company: "Impulse",
    role: "Product Designer",
    date: "present",
    logo: { src: "/images/logos/impulse.svg", alt: "Логотип Impulse" },
    result: ["В процессе"],
    description:
      "Спроектировал сервис с нуля: одна кнопка на главном экране для момента срыва, оценка силы желания и отслеживание прогресса по дням.",
    tags: ["Mobile", "Health", "Личный"],
    screens: screens("impulse", "Экраны приложения Impulse"),
    screensGap: 20,
  },
  // Figma 7475:4553 — метрики нет
  {
    slug: "smart-office",
    company: "Умный офис",
    role: "Product Designer",
    date: { year: 2024, month: 2 },
    // Логотип из слоёв макета (7475:4561): подложка 40×40 с обводкой внутрь + растровый значок 22×22 на (10, 10).
    logo: {
      src: "/images/logos/smart-office-bg.svg",
      alt: "Логотип «Умного офиса»",
      icon: { base: "/assets/icons/smart-office-building", x: 10, y: 10, size: 22 },
    },
    description:
      "Спроектировал сервис для сотрудников компании: бронирование рабочих мест и переговорок, запись на активности.",
    tags: ["Mobile", "B2B", "Личный"],
    screens: screens("smart-office", "Экраны приложения «Умный офис»"),
    // В макете 32px, по решению — 20px, как у остальных кейсов.
    screensGap: 20,
  },
];
