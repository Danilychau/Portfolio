import type { CaseCarouselSlide, CaseContent } from "./types";

const IMAGES = "/images/cases/idpay-onboarding-about";

/** PNG и WebP @2x/@3x: `${IMAGES}/<name>@2x.png` … */
const retina = (name: string, width: number, height: number) => ({
  src: `${IMAGES}/${name}@2x.png`,
  srcSet: `${IMAGES}/${name}@2x.png 2x, ${IMAGES}/${name}@3x.png 3x`,
  webpSrcSet: `${IMAGES}/${name}@2x.webp 2x, ${IMAGES}/${name}@3x.webp 3x`,
  width,
  height,
});

const PROBLEM_IMAGES = "/assets/images/cases/idpay-onboarding-problem";

/** Экран блока «Проблема» 175×362: экспорт узла PHONE из Figma, @2x/@3x в PNG и WebP. */
const phone = (name: string, alt: string) => ({
  src: `${PROBLEM_IMAGES}/${name}@2x.png`,
  srcSet: `${PROBLEM_IMAGES}/${name}@2x.png 2x, ${PROBLEM_IMAGES}/${name}@3x.png 3x`,
  webpSrcSet: `${PROBLEM_IMAGES}/${name}@2x.webp 2x, ${PROBLEM_IMAGES}/${name}@3x.webp 3x`,
  width: 175,
  height: 362,
  alt,
});

/** Экраны регистрации до редизайна — в порядке макета (Figma 7505:4864, PHONE 3–12). */
const problemScreens: CaseCarouselSlide[] = [
  { image: phone("screen-1", "Экран онбординга «Переводы за границу»") },
  { image: phone("screen-2", "Экран ввода номера телефона") },
  {
    image: phone("screen-3", "Экран «Давайте познакомимся!» с вводом ФИО"),
    // Неразрывный пробел в числе — перенос как в макете: «Здесь уходили / 1 687 человека»
    caption: { text: "Здесь уходили 1\u00a0687 человека", width: 96, offset: 12 },
  },
  { image: phone("screen-4", "Экран ввода даты рождения") },
  {
    image: phone("screen-5", "Экран ввода кода из SMS"),
    // Figma 7505:4877: подпись шире (108px) и на 16px ниже экрана
    caption: { text: "405 человек не попадали сюда", width: 108, offset: 16 },
  },
  { image: phone("screen-6", "Экран «Придумайте код для входа»") },
  { image: phone("screen-7", "Экран «Повторите код»") },
  { image: phone("screen-8", "Экран «Проверьте данные» с ФИО и паспортом от мобильного оператора") },
  { image: phone("screen-9", "Экран «Все готово»: данные отправлены на проверку") },
  { image: phone("screen-10", "Главный экран приложения со статусом идентификации") },
];

/** Страница кейса «idpay. Онбординг и идентификация» (Figma 7499:2999). */
export const idpayOnboarding: CaseContent = {
  slug: "idpay-onboarding",

  // Figma 7499:3091
  about: {
    title: "idpay. Онбординг и идентификация",
    date: "Сентябрь 2026",
    facts: [
      { label: "Роль", value: "Senior Product Designer" },
      { label: "Команда", value: "1 PD, 1 PM, 1BA, 1QA, 2 DEV" },
      { label: "Срок", value: "1.5 месяца" },
      { label: "Платформа", value: "iOS, Android" },
    ],
    description:
      "idpay — сервис международных переводов из России в Армению. Я разделил регистрацию и идентификацию: пользователь теперь попадает в приложение за 3 экрана вместо 9 и проходит паспортную проверку тогда, когда она нужна, а не на входе.",
    highlights: {
      hero: {
        title: "Регистрация отделена\nот идентификации",
        text: "Вход по номеру и SMS — паспорт\nне нужен на старте.",
        image: {
          // Десктоп: Figma 7499:3130 «SMS crop» 271×405, SVG-экспорт без фона карточки
          src: `${IMAGES}/screen-sms.svg`,
          alt: "Экран ввода SMS-кода в приложении idpay",
          width: 271,
          height: 405,
          // Мобильный: Figma 7500:3868 — телефон 232px по центру, видимая часть + обводка 1.2px
          mobile: retina("screen-sms-mobile", 234.667, 239.333),
        },
      },
      metrics: [
        {
          value: "+12%",
          caption: ["Конверсия в успешную идентификацию. Рост с 37% до 49% за 28 дней"],
        },
        {
          value: "500+",
          caption: ["граждан РФ из Армении\nв месяц идентифицируются\nпо номеру"],
        },
      ],
      steps: {
        from: "9",
        to: "3",
        caption: "Экрана до входа\nв приложение",
      },
      feature: {
        title: "Быстрая идентификация",
        text: "по номеру телефона или паспорту.",
        image: {
          // Десктоп: Figma 7500:4792 — видимая часть телефона 157×340, обрезанная карточкой, + обводка 0.8px
          ...retina("screen-identification", 122, 179.333),
          alt: "Экран выбора способа идентификации в приложении idpay",
          // Мобильный: Figma 7500:4722 — телефон 232px по центру
          mobile: retina("screen-identification-mobile", 234.667, 239.333),
        },
      },
    },
  },

  // Figma 7499:3002
  context: {
    title: "Контекст",
    text: "С 2022 года регистрация и идентификация шли одним flow: чтобы войти в приложение, нужно было подтвердить личность. Для подходящих номеров это происходило автоматически через мобильного оператора (IDX), для остальных нужна была паспортная проверка.",
  },

  // Figma 7499:3281
  problem: {
    title: "Проблема",
    lead: "Пользователи бросают регистрацию на этапе идентификации",
    text: "Из 8 600 человек, начавших регистрацию во 2 кв. 2026, до конца не дошли 3 246 (37,7%). Больше половины из них (1 687) уже подтвердили телефон и ушли на шаге идентификации: ввод ФИО, даты рождения и паспортных данных.",
    carousel: {
      label: "Экраны регистрации до редизайна",
      prevLabel: "Назад",
      nextLabel: "Вперёд",
      slides: problemScreens,
    },
    funnel: {
      title: "Воронка потерь",
      columns: ["Причина", "Человек", "Доля от\u00a0потерь"],
      rows: [
        { reason: "Ушли после успешной проверки", people: "1 687", share: "52%" },
        { reason: "Иностранцы без паспорта РФ", people: "662", share: "20%" },
        { reason: "Не прошли сверку ФИО и даты рождения", people: "405", share: "12%" },
        { reason: "Технический шум", people: "272", share: "8%" },
        { reason: "Отказались сами", people: "220", share: "7%" },
      ],
      total: { label: "Итого не дошли до конца", people: "3 246" },
    },
  },

  // Figma 7499:3218
  task: {
    title: "Задача",
    lead: "Сократить потери на регистрации и идентификации:",
    items: [
      "Разделить регистрацию и идентификацию на два отдельных шага.",
      "Перепроектировать флоу идентификации по номеру телефона.",
      "Отрисовать шторку, в которой пользователю, когда он хочет сделать перевод, предлагается пройти идентификацию.",
      "Предложить флоу для граждан РФ, живущих в Армении.",
    ],
  },
};
