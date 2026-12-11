/**
 * Контент анимации онбординга idpay в первом телефоне главной
 * (src/components/OnboardingFlowAnimation.tsx). Экраны — Figma
 * tLMCldCaWlKblZclby6JBQ, узел 2459:16273, слева направо.
 */

const DIR = "/images/cases/idpay-onboarding-flow";

export const onboardingFlow = {
  phone: {
    title: "Введите номер телефона",
    countryCode: "+7",
    placeholder: "000 000 00 00",
    /** Цифры номера; пробелы маски ставит компонент: 3-3-2-2 → «968 012 67 67» */
    digits: "9680126767",
    groups: [3, 3, 2, 2],
    button: "Продолжить",
    /**
     * Цифровая клавиатура iOS (phone pad, Figma 2184:10231 «Keyboard/Default»):
     * подсказка автозаполнения сверху и ряды клавиш; null — пустая клетка.
     */
    keyboard: {
      suggestion: { label: "Phone", value: "+7 (968) 012-67-67" },
      rows: [
        [{ digit: "1", letters: "" }, { digit: "2", letters: "ABC" }, { digit: "3", letters: "DEF" }],
        [{ digit: "4", letters: "GHI" }, { digit: "5", letters: "JKL" }, { digit: "6", letters: "MNO" }],
        [{ digit: "7", letters: "PQRS" }, { digit: "8", letters: "TUV" }, { digit: "9", letters: "WXYZ" }],
        [null, { digit: "0", letters: "" }, null],
      ],
    },
  },
  sms: {
    title: "SMS-код",
    sentTo: "Отправили на номер",
    /** «+7 ••• ••• 67 67»: код страны, две группы точек, хвост номера */
    maskedPrefix: "+7",
    maskedSuffix: "67 67",
    validity: "Код действует 2 минуты",
    code: "7212",
    resend: "Запросить новый можно через",
    /** С какого значения тикает таймер, секунд (00:32) */
    timerFrom: 32,
    /** Та же цифровая клавиатура, что на вводе номера, но с подсказкой кода и клавишей ⌫ */
    keyboardSuggestion: { label: "SMS", value: "7212" },
    /** Пуш о пришедшей СМС (Figma 2464:17013): отправитель, текст, время */
    notification: {
      sender: "idpay",
      text: "7212",
      time: "сейчас",
    },
  },
  pin: {
    titles: {
      set: "Установите код доступа",
      repeat: "Повторите код",
      success: "Успешно подтверждено",
    },
    /** Цифры, которые «нажимаются» на паде, — один и тот же код дважды */
    code: "2580",
    /** Ряды цифрового пада; null — пустая клетка, "back" — «стереть» */
    pad: [
      ["1", "2", "3"],
      ["4", "5", "6"],
      ["7", "8", "9"],
      [null, "0", "back"],
    ] as const,
  },
  keyboards: {
    /** Высота цифровой клавиатуры (вёрстка) */
    phoneHeight: 346,
  },
  icons: {
    back: `${DIR}/back.svg`,
    clear: `${DIR}/clear.svg`,
    flag: `${DIR}/flag-ru.svg`,
    backspace: `${DIR}/backspace.svg`,
    cellular: `${DIR}/cellular.svg`,
    wifi: `${DIR}/wifi.svg`,
    battery: `${DIR}/battery.svg`,
    pushIcon: `${DIR}/idpay-push.svg`,
  },
  statusTime: "9:41",
} as const;
