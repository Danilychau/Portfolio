import { onboardingFlow } from "./onboarding-flow";

/**
 * Контент анимации ввода российского номера в «Этап 3. Идентификация» кейса idpay
 * (src/components/PhoneNumberAnimation.tsx). Экраны — Figma tLMCldCaWlKblZclby6JBQ,
 * 2557:16177 (пустой) и 2557:16211 (номер введён). Номер, маска и клавиши — общие
 * с онбордингом.
 */
export const phoneNumber = {
  title: onboardingFlow.phone.title,
  subtitle: "Пришлём на него код в SMS",
  countryCode: onboardingFlow.phone.countryCode,
  placeholder: onboardingFlow.phone.placeholder,
  digits: onboardingFlow.phone.digits,
  keys: onboardingFlow.phone.keyboard.rows.flat(),
  operators: {
    /** Вырезка из экспорта экрана Figma (step3-ru-number@4x.png), 2.79 px на точку */
    logos: "/images/cases/idpay-onboarding-flow/operators@4x.png",
    label: "Билайн, МегаФон, t2, МТС",
  },
  button: onboardingFlow.phone.button,
  backIcon: onboardingFlow.icons.back,
  clearIcon: onboardingFlow.icons.clear,
} as const;
