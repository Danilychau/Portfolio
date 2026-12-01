import type { CaseContent } from "./types";

const IMAGES = "/images/cases/idpay-onboarding-about";

/** PNG и WebP @2x/@3x: `${IMAGES}/<name>@2x.png` … */
const retina = (name: string, width: number, height: number) => ({
  src: `${IMAGES}/${name}@2x.png`,
  srcSet: `${IMAGES}/${name}@2x.png 2x, ${IMAGES}/${name}@3x.png 3x`,
  webpSrcSet: `${IMAGES}/${name}@2x.webp 2x, ${IMAGES}/${name}@3x.webp 3x`,
  width,
  height,
});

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
};
