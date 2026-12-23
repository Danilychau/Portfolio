import { phoneScreen } from "./phone-screen";
import type { CaseContent, MockupImage, PhoneScrollList } from "./types";

/** Картинки и иконки кейса, экспорт из Figma. */
const ASSETS = "/cases/idpay-top-up";

/**
 * Скриншот бенчмарка в «Исследовании» (Figma 7530:4776, 7530:4786):
 * видимый в макете кадр 168.242×156.225, вырезан из исходника. Два файла:
 * @2x (337w) и полный 589w ≈ 3.5x — предел исходников (591–664px по ширине),
 * без потерь (WebP lossless). Компонент задаёт sizes с двойным запасом,
 * поэтому на ретине берётся полный кадр.
 */
function researchShot(name: string, alt: string): MockupImage {
  const base = `${ASSETS}/research/${name}`;
  return {
    src: `${base}.png`,
    srcSet: `${base}@2x.png 337w, ${base}.png 589w`,
    webpSrcSet: `${base}@2x.webp 337w, ${base}.webp 589w`,
    width: 168.242,
    height: 156.225,
    alt,
  };
}

/** Экран «До / Сейчас» (Figma 7530:4813 и соседние): телефон 224×462 в карточке 271×511. */
const solutionScreen = (name: string, alt: string) => phoneScreen(`${ASSETS}/solution/${name}`, "pair", alt);

/** Телефон «2. СБП» (Figma 7530:4834 и соседние): 286.67×592. Ширины файлов — как при экспорте. */
const sbpScreen = (name: string, alt: string) => phoneScreen(`${ASSETS}/solution/${name}`, "card", alt);

/**
 * Список банков для «Выбора банка»: слой Banks (Figma 7594:5903), экспорт — sbp-banks-source@3x.png.
 * В картинке sbp-bank-4k (1985px по ширине) список начинается в точке 162×1665 и шириной 1660px,
 * то есть при телефоне 287px — 23.42×240.73. Окно стоит на целых пикселях от угла телефона (23×240),
 * а дробный остаток — прозрачное поле в файлах @2x–@4x: иначе браузер округляет картинку
 * и окно по отдельности, и первый кадр расходится с картинкой на пиксель.
 */
const bankFiles = (ext: "png" | "webp") =>
  [2, 3, 4].map((density) => `${ASSETS}/solution/sbp-banks@${density}x.${ext} ${241 * density}w`).join(", ");

/** Доля ширины телефона (287px). +0.005px — чтобы при округлении вниз до 1/64px пиксель остался целым. */
const ofPhone = (px: number) => `${(((px + 0.005) / 287) * 100).toFixed(4)}%`;

const bankList: PhoneScrollList = {
  image: {
    src: `${ASSETS}/solution/sbp-banks@2x.png`,
    srcSet: bankFiles("png"),
    webpSrcSet: bankFiles("webp"),
    width: 241,
    height: 578,
    alt: "",
  },
  left: ofPhone(23),
  top: ofPhone(240),
  width: ofPhone(241),
};

/**
 * Кейс «idpay. Пополнение счёта и СБП» (Figma 7530:4689).
 * Меню — Figma 7530:4874, блоки — по порядку макета.
 */
export const idpayTopUp: CaseContent = {
  slug: "idpay-top-up",

  // Якоря этого кейса: «О продукте» — #info (в старых кейсах — #product).
  sections: [
    { id: "info", label: "О продукте" },
    { id: "context", label: "Контекст" },
    { id: "problem", label: "Проблема" },
    { id: "task", label: "Задача" },
    { id: "research", label: "Исследование" },
    { id: "solution", label: "Решение" },
    { id: "result", label: "Результат" },
  ],

  // Figma 7530:4691
  about: {
    title: "idpay. Пополнение счёта и СБП",
    date: "Март, 2026",
    facts: [
      { label: "Роль", value: "Senior Product Designer" },
      { label: "Команда", value: "1\u00a0PD, 1\u00a0PM, 2\u00a0DEV" },
      { label: "Срок", value: "14 дней" },
      { label: "Платформа", value: "iOS, Android" },
    ],
    description:
      "idpay — сервис международных переводов из России в Армению. Я разработал пополнение счёта через СБП: теперь пользователи могут пополнять его с карты любого российского банка.",
    highlights: {
      layout: "phone",
      hero: {
        title: "СБП",
        text: "новый способ пополнения",
        phone: {
          // Figma 7530:4732 img_phone 246.586×501, исходник 2016×4096 → @2x/@3x/@4x
          src: `${ASSETS}/phone@2x.png`,
          srcSet: `${ASSETS}/phone@2x.png 2x, ${ASSETS}/phone@3x.png 3x, ${ASSETS}/phone@4x.png 4x`,
          webpSrcSet: `${ASSETS}/phone@2x.webp 2x, ${ASSETS}/phone@3x.webp 3x, ${ASSETS}/phone@4x.webp 4x`,
          width: 246.586,
          height: 501,
          alt: "Экран перевода в приложении idpay с кнопкой «Пополнить через СБП»",
        },
        // Figma 7530:4733
        account: {
          name: "Счет idpay",
          balanceLabel: "Баланс:",
          balance: "112 579,00 ₽",
          action: "Пополнить через СБП",
        },
      },
      metrics: [
        {
          value: "+16%",
          // Figma 7530:4720; в макете опечатка «кшелька», здесь исправлена
          caption: ["Конверсия в пополнение внутреннего кошелька “счет idpay”"],
        },
        { value: "+4%", caption: ["к Retention в удержание за 30 дней"] },
      ],
      clicks: {
        value: "3",
        unit: "клика",
        caption: "и успешное пополнение прямо внутри приложения",
      },
    },
  },

  // Figma 7530:4751
  context: {
    title: "Контекст",
    text: "Команда продукта хотела, чтобы больше пользователей пополняли счёт и чаще делали переводы. Эти два действия напрямую влияют на ключевые метрики продукта. Чем чаще человек пополняет счёт, тем выше шанс, что он останется с сервисом.",
  },

  // Figma 7530:4757
  problem: {
    layout: "text",
    title: "Проблема",
    text: "Пополнить счёт можно было только через банкомат Совкомбанка. Для пользователей в Армении это невозможно: таких банкоматов там нет. Для пользователей в России это неудобно: нужно найти банкомат и потратить время чтобы прийти к нему.",
  },

  // Figma 7530:4865 (в слоях Figma лежит последним, на странице — после «Проблемы»)
  task: {
    layout: "list",
    title: "Задача",
    compact: true,
    items: [
      "Спроектировать и внедрить функционал СБП в переводах.",
      "Выделить «счет idpay» меткой «Рекомендуем».",
      "Отрисовать Fullscreen-экран для пользователей в первой сессии.",
    ],
  },

  // Figma 7530:4763
  research: {
    layout: "benchmarks",
    title: "Исследование",
    benchmarks: {
      title: "Бенчмарки",
      text: [
        "Задача пришла от бизнеса, и я начал с бенчмарка: разобрал, как устроены пополнение и оплата в ",
        { text: "Мегамаркете", weight: "medium" },
        ", ",
        { text: "Яндекс Лавке", weight: "medium" },
        ", ",
        { text: "Wildberries", weight: "medium" },
        ", ",
        { text: "Ozon", weight: "medium" },
        " и ",
        { text: "Яндекс Маркете.", weight: "medium" },
      ],
    },
    insights: [
      {
        title: "Инсайт 1. Пополнение там, где оно нужно",
        text: [
          { text: "Я.Лавка, Озон:", weight: "medium" },
          " способы оплаты в одном ряду, СБП среди них. Если на карте не хватает денег, экран сразу показывает сумму (262 ₽) и кнопку «Пополнить».",
        ],
        label: "Скриншоты Яндекс Лавки и Ozon",
        shots: [
          researchShot(
            "insight-1-yandex-lavka",
            "Яндекс Лавка: способы оплаты в одном ряду и плашка «На карте не хватает 247 ₽» с кнопкой «Пополнить»",
          ),
          researchShot(
            "insight-1-ozon",
            "Ozon: плашка «Не хватает 436 ₽ в Ozon Банке» и кнопка «Пополнить и оплатить»",
          ),
        ],
      },
      {
        title: "Инсайт 2. Шаги до пополнения",
        text: [
          { text: "Я.Лавка:", weight: "medium" },
          " 3 экрана до платежа. Недостающая для оплаты сумма подставляется заранее.",
        ],
        label: "Три шага пополнения в Яндекс Лавке",
        shots: [
          researchShot("insight-2-source", "Яндекс Лавка, шаг 1: выбор источника — счёт или карта другого банка"),
          researchShot("insight-2-amount", "Яндекс Лавка, шаг 2: экран «Пополнение» с подставленной суммой 262 ₽"),
          researchShot("insight-2-processing", "Яндекс Лавка, шаг 3: «Обрабатываем платёж» на 10 ₽"),
        ],
      },
    ],
    summary:
      "Бенчмарки показали, что в Яндекс Лавке и Ozon пополнение встроено прямо в момент оплаты: если денег не хватает, пользователь сразу видит нужную сумму и кнопку «Пополнить».",
  },

  // Figma 7530:4801
  solution: {
    layout: "redesign",
    title: "Решение",
    structure: {
      title: "1. Структура страницы",
      // Текст как в макете (Figma 7530:4809), с опечатками
      text: [
        "Усилил иерархию и структуру. Так же было принято глабальное решение изменение шрифта и эта былапервая страницас сисетмным новым шрифтотм.",
      ],
      comparison: [
        {
          image: solutionScreen(
            "page-before",
            "Экран «Отправить» до редизайна: электронный кошелёк, телефон получателя и сумма списания",
          ),
          caption: "«До»",
        },
        {
          image: solutionScreen(
            "page-after",
            "Экран «Отправить» сейчас: блоки «Откуда» со счётом idpay и кнопкой «Пополнить через СБП», «Куда» и «Сумма перевода»",
          ),
          caption: "«Сейчас»",
        },
      ],
      sheet: {
        text: ["Шторка выбора способа оплаты переработана и оптимизирована."],
        comparison: [
          {
            image: solutionScreen(
              "sheet-before",
              "Шторка «Выберите способ оплаты» до редизайна: Совкомбанк, электронный кошелёк и «Добавить карту»",
            ),
            caption: "«До»",
          },
          {
            image: solutionScreen(
              "sheet-after",
              "Шторка «Способы оплаты» сейчас: карты и счёт idpay с меткой «Рекомендуем»",
            ),
            caption: "«Сейчас»",
          },
        ],
      },
    },
    sbp: {
      title: "2. СБП",
      text: ["Новый способ пополнения. Полноэкранный онбординг знакомит с ним при первом открытии."],
      onboarding: {
        image: sbpScreen(
          "sbp-fullscreen",
          "Полноэкранный онбординг «Пополняйте счёт idpay через СБП» с кнопкой «На главную»",
        ),
        top: -137,
        caption: "«Fullscreen»",
      },
      stepsText: ["Пополнение за три шага: выбор банка, ввод суммы, подтверждение в приложении банка."],
      steps: [
        {
          image: sbpScreen("sbp-bank", "Шторка «Выберите банк»: поиск и список банков — Т-Банк, Сбербанк, Альфа Банк и другие"),
          top: 32,
          caption: "«Выбор банка»",
          scrollList: bankList,
        },
        {
          image: sbpScreen(
            "sbp-amount",
            "Экран «Пополнение»: откуда — Т-Банк, куда — счёт idpay, сумма перевода 45 000 ₽ и цифровая клавиатура",
          ),
          top: 32,
          caption: "«Ввод суммы»",
          amountInput: ["20000", "45000"],
        },
      ],
      success: {
        title: "Что дальше",
        text: "пользователь переходит в приложение своего банка и подтверждает запрос на пополнение.",
        image: sbpScreen(
          "sbp-success",
          "Экран успеха «Вы запросили деньги из Т-Банк» с кнопкой «Вернуться к переводу»",
        ),
        caption: "«Success Screen»",
      },
    },
  },

  // Figma 7530:4852
  result: {
    title: "Результат",
    titleWeight: "medium",
    lead: "После запуска:",
    items: [
      [
        "Конверсия в пополнение: ",
        { text: "+16%", weight: "medium" },
        " ",
        // Неразрывные пробелы: приписка переносится целиком
        { text: "(до/после\u00a0за\u00a01\u00a0мес)", muted: true, italic: true },
      ],
      [
        "Retention: ",
        { text: "+4%", weight: "medium" },
        " ",
        { text: "(период\u00a0за\u00a01\u00a0мес)", muted: true, italic: true },
      ],
    ],
  },
};
