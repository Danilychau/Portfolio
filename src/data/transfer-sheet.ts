/**
 * Контент анимации «Перевод → шторка „Откройте переводы“» в карточке «Этап 2. Продукт»
 * кейса idpay (src/components/TransferSheetAnimation.tsx). Экраны — Figma
 * ZuZZJOpgLjkzUcSRMfTAqD, 7335:8790 (перевод) и 7335:8981 (со шторкой).
 */

const DIR = "/images/cases/idpay-transfer-sheet";

export const transferSheet = {
  title: "Перевод",
  from: {
    label: "Откуда",
    bank: "Т-Банк",
    /** «5536 55•• •••• 5536»: точки — SVG из макета */
    cardStart: "5536",
    cardMiddle: "55",
    cardEnd: "5536",
  },
  to: {
    label: "Куда",
    phone: "+7 968 212 59 02",
  },
  amount: {
    label: "Сумма перевода",
    /** Значение до и после тапа по чипу; «₽» — отдельно, он не анимируется */
    from: "0",
    to: "10 000",
    currency: "₽",
    chips: ["+ 1 000 ₽", "+ 5 000 ₽", "+ 10 000 ₽"],
    /** Индекс чипа, по которому тапает курсор */
    tapChip: 2,
    limit: { prefix: "от ", min: "100 ₽", middle: " до ", max: "198 000 ₽", suffix: " с учетом вашего лимита" },
  },
  fee: { label: "Комиссия", value: "0 ₽" },
  debit: { label: "Сумма списания" },
  button: "Рассчитать сумму перевода",
  sheet: {
    title: "Откройте переводы",
    text: "Пройдите быструю идентификацию — после неё можно отправлять деньги по номеру телефона и карте.",
    primary: "Пройти идентификацию",
    secondary: "Не сейчас",
  },
  icons: {
    back: `${DIR}/back.svg`,
    bank: `${DIR}/box.svg`,
    chevron: `${DIR}/chevron.svg`,
    dots2: `${DIR}/dots2.svg`,
    dots4: `${DIR}/dots4.svg`,
    addContact: `${DIR}/addcontact.svg`,
    info: `${DIR}/info.svg`,
    /** «30%» в плашке прогресса — вектор из макета */
    progressLabel: `${DIR}/pct30.svg`,
    lock: `${DIR}/lock.png`,
  },
} as const;
