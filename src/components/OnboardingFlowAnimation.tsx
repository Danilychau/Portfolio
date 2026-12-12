"use client";

import {
  AnimatePresence,
  MotionConfig,
  motion,
  useAnimate,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { onboardingFlow as flow } from "@/data/onboarding-flow";

/* ───────────────────────── Тайминги (мс) — крутить здесь ───────────────────────── */

/** Экран 1: курсор мигает, потом печатается номер. */
const TYPE_START_MS = 800;
/** Шаг между цифрами номера и разброс к нему (±30 мс, фиксированный — цикл всегда одинаковый). */
const TYPE_STEP_MS = 110;
const TYPE_JITTER_MS = [14, -22, 27, -9, 18, -28, 6, 23, -17, 0];
/** Нажатие клавиши на цифровой клавиатуре: фон темнеет и возвращается (ease-out). */
const PHONE_KEY_PRESS_MS = 120;
/** Крестик очистки: fade + scale 0.8 → 1. */
const CLEAR_IN_MS = 150;
const CLEAR_IN_SCALE = 0.8;
/** «Продолжить»: серый → фиолетовый на последней цифре (ease-out). */
const BUTTON_COLOR_MS = 200;
/** Тап по кнопке: scale 1 → 0.97 → 1 и круг-след. */
const TAP_AT_MS = 2600;
const TAP_PRESS_MS = 120;
const TAP_PRESS_SCALE = 0.97;
const TAP_RIPPLE_MS = 450;
/** Точка тапа на кнопке, в точках экрана (кнопка 343×52). */
const TAP_POINT = { x: 196, y: 28 };

/** iOS push: новый экран справа, старый уходит на 30% влево и темнеет. */
const PUSH_MS = 350;
const PUSH_EASE = [0.32, 0.72, 0, 1] as const;
const PUSH_PARALLAX = "-30%";
const PUSH_DIM = 0.12;
/** Переход на SMS; клавиатура остаётся, картинка меняется на SMS-раскладку. */
const SMS_PUSH_AT_MS = 2900;
const KEYBOARD_SWAP_MS = 200;
/** Код из SMS: цифра появляется с fade и подъёмом на 4pt. */
/**
 * Экран «SMS-код», мс — крутить здесь. Отсчёт от момента, когда экран SMS доехал
 * (SMS_PUSH_AT_MS + PUSH_MS): ячейки пустые, курсор мигает в первой, плашки
 * автозаполнения нет → пауза → пуш с кодом выезжает сверху, за ним появляется
 * плашка «SMS 7212» → пауза → цифры по одной → пауза → пуш уезжает вверх →
 * переход на следующий экран. Всё, что дальше, сдвигается вместе с этой цепочкой.
 */
const SMS_TIMING = {
  /** Экран стоит пустым до пуша */
  delayBeforePush: 500,
  /** Пуш выезжает: slide-down + fade-in, ease-out */
  pushIn: 350,
  /** Плашка «SMS 7212» в клавиатуре — через столько после начала пуша */
  suggestionDelay: 150,
  /** Пауза после того, как пуш выехал, до первой цифры */
  delayPushToTyping: 1000,
  /** Между цифрами кода */
  digitInterval: 180,
  /** После последней цифры до того, как пуш начнёт уезжать */
  delayAfterLastDigit: 300,
  /** Пуш уезжает: slide-up + fade-out */
  pushOut: 300,
  /** После того как пуш уехал — переход на следующий экран */
  delayPushOutToNextScreen: 0,
} as const;
const SMS_DIGIT_IN_MS = 150;
const SMS_DIGIT_RISE = "16.667%"; // 4pt от высоты строки 24pt
const SMS_CELL_COLOR_MS = 150;
/** Геометрия пуша (снято с экспорта Figma 2464:17013): 10pt от краёв экрана, 53.6pt от верха, 355×66, радиус 23 */
const BANNER_LEFT = 10;
const BANNER_TOP = 53.6;
const BANNER_H = 66;
const BANNER_RADIUS = 23;
/** Текст в макете на 0.6pt ниже центра плашки (базовые линии 82.5 и 102.4pt): margin-top = 2 × 0.6 */
const BANNER_TEXT_SHIFT = 1.2;
/** Цепочка экрана SMS в абсолютном времени цикла (считается из SMS_TIMING). */
const SMS_SCREEN_READY_MS = SMS_PUSH_AT_MS + PUSH_MS;
const BANNER_IN_AT_MS = SMS_SCREEN_READY_MS + SMS_TIMING.delayBeforePush;
const BANNER_IN_MS = SMS_TIMING.pushIn;
const SMS_SUGGESTION_AT_MS = BANNER_IN_AT_MS + SMS_TIMING.suggestionDelay;
const SMS_TYPE_START_MS =
  BANNER_IN_AT_MS + SMS_TIMING.pushIn + SMS_TIMING.delayPushToTyping;
const SMS_TYPE_STEP_MS = SMS_TIMING.digitInterval;
const SMS_LAST_DIGIT_AT_MS =
  SMS_TYPE_START_MS + (flow.sms.code.length - 1) * SMS_TYPE_STEP_MS;
const BANNER_OUT_AT_MS = SMS_LAST_DIGIT_AT_MS + SMS_TIMING.delayAfterLastDigit;
const BANNER_OUT_MS = SMS_TIMING.pushOut;
/** Таймер «00:32» тикает раз в секунду. */
const TIMER_TICK_MS = 1000;

/** Переход на «Установите код доступа»: клавиатура уезжает, пад проявляется по строкам. */
const PIN_PUSH_AT_MS =
  BANNER_OUT_AT_MS + SMS_TIMING.pushOut + SMS_TIMING.delayPushOutToNextScreen;
const KEYBOARD_HIDE_MS = 250;
const PAD_ROW_DELAY_MS = 100;
const PAD_ROW_STAGGER_MS = 40;
const PAD_ROW_IN_MS = 200;
/** Точки кода заполняются по одной; клавиша на паде вспыхивает. */
const PIN_START_MS = PIN_PUSH_AT_MS + 500;
const PIN_STEP_MS = 280;
const DOT_COLOR_MS = 120;
const KEY_FLASH_MS = 120;
const KEY_FLASH_OUT_MS = 120;
/** «Повторите код»: заголовок crossfade, верхний ряд поднимается, второй заполняется. */
const REPEAT_AT_MS = PIN_PUSH_AT_MS + 2000;
const REPEAT_START_MS = PIN_PUSH_AT_MS + 2200;
const TITLE_FADE_MS = 200;
const DOTS_SHIFT_MS = 250;
/** Успех: точки по очереди зеленеют с «пульсом», «стереть» исчезает. */
const SUCCESS_AT_MS = PIN_PUSH_AT_MS + 3500;
const SUCCESS_STAGGER_MS = 50;
const SUCCESS_POP_MS = 250;
const SUCCESS_POP_SCALE = 1.25;
const BACKSPACE_OUT_MS = 200;
/** Конец цикла: экран уходит в белый, под белым всё сбрасывается, экран 1 проявляется. */
const FADE_OUT_AT_MS = PIN_PUSH_AT_MS + 5900;
const FADE_OUT_MS = 600;
const FADE_IN_MS = 400;
/** Вариант part="registration": вместо перехода на код доступа экран SMS уходит в белый. */
const SHORT_FADE_OUT_AT_MS = PIN_PUSH_AT_MS;
/**
 * Вариант part="passcode": цикл начинается сразу на «Установите код доступа» и идёт
 * по тем же таймингам полного флоу, сдвинутым так, что первая точка кода
 * заполняется через PASSCODE_START_MS после начала цикла.
 */
const PASSCODE_START_MS = 800;
const PASSCODE_SHIFT_MS = PIN_START_MS - PASSCODE_START_MS;
/** Скачок времени за кадр не больше этого (вкладка в фоне, подлагивание). */
export const MAX_FRAME_MS = 100;
/** Какая доля телефона должна быть видна, чтобы анимация шла. */
export const IN_VIEW_AMOUNT = 0.2;

/* ───────────────────────── Геометрия ───────────────────────── */

/*
 * Всё внутри телефона — в точках макета: экран 375×812. Экспорт телефона из Figma —
 * 1985×4096 px, экран в нём 1813 px шириной, т.е. 4.835 px на точку. Отсюда размеры
 * рамки. Единица --u = ширина контейнера / ширина телефона в точках — всё считается
 * от ширины карточки (container query), поэтому текст и иконки рисуются в реальном
 * размере, а не масштабируются картинкой.
 */
const PX_PER_PT = 1813 / 375;
export const PHONE_W = 1985 / PX_PER_PT; // 410.55
export const PHONE_ASPECT = "1985 / 4096";
const RIM = 28 / PX_PER_PT; // серебристый ободок
export const BEZEL = 86 / PX_PER_PT; // ободок + чёрная рамка до экрана
export const SCREEN_W = 375;
export const SCREEN_H = 812;
const PHONE_RADIUS = 64;
const BEZEL_RADIUS = 58;
export const SCREEN_RADIUS = 48;
/** Оптический размер SF Pro как у Display (в макете весь текст SF Pro Display). */
export const DISPLAY_OPTICAL_SIZE = '"opsz" 28';

export const u = (pt: number) => `calc(${pt} * var(--u))`;
const box = (
  left: number,
  top: number,
  width?: number,
  height?: number,
): CSSProperties => ({
  position: "absolute",
  left: u(left),
  top: u(top),
  width: width === undefined ? undefined : u(width),
  height: height === undefined ? undefined : u(height),
});
const type = (size: number, lineHeight: number): CSSProperties => ({
  fontSize: u(size),
  lineHeight: u(lineHeight),
});
const ms = (value: number) => value / 1000;

/** Слой анимации на своей GPU-плоскости: к трансформу Framer Motion добавляется translateZ(0). */
const gpu = (_: unknown, generated: string) =>
  generated === "none" ? "translateZ(0)" : `${generated} translateZ(0)`;

/* ───────────────────────── Состояние и таймлайн ───────────────────────── */

type Screen = 0 | 1 | 2;
type PinStage = "set" | "repeat" | "success";

interface FlowState {
  /** Номер цикла: под белым экраном дерево пересоздаётся и встаёт в начало без анимаций. */
  cycle: number;
  screen: Screen;
  phoneDigits: number;
  tap: number;
  smsDigits: number;
  timer: number;
  pinStage: PinStage;
  pin1: number;
  pin2: number;
  /** Последняя нажатая клавиша пада; n — счётчик, чтобы вспышка повторялась. */
  press: { key: string; n: number } | null;
  /** Баннер СМС на экране */
  banner: boolean;
  /** Плашка автозаполнения «SMS 7212» над клавиатурой */
  smsSuggestion: boolean;
  whiteout: boolean;
}

interface FlowEvent {
  at: number;
  apply: (state: FlowState) => FlowState;
}

const PHONE_LENGTH = flow.phone.digits.length;
const CODE_LENGTH = flow.pin.code.length;

const INITIAL: FlowState = {
  cycle: 0,
  screen: 0,
  phoneDigits: 0,
  tap: 0,
  smsDigits: 0,
  timer: flow.sms.timerFrom,
  pinStage: "set",
  pin1: 0,
  pin2: 0,
  press: null,
  banner: false,
  smsSuggestion: false,
  whiteout: false,
};

/** prefers-reduced-motion: сразу экран 7 «Успешно подтверждено». */
const FINAL: FlowState = {
  ...INITIAL,
  screen: 2,
  phoneDigits: PHONE_LENGTH,
  smsDigits: flow.sms.code.length,
  smsSuggestion: true,
  pinStage: "success",
  pin1: CODE_LENGTH,
  pin2: CODE_LENGTH,
};

/** Вариант «код доступа»: начало цикла — экран кода, клавиатура уже спрятана. */
const INITIAL_PASSCODE: FlowState = {
  ...INITIAL,
  screen: 2,
  phoneDigits: PHONE_LENGTH,
  smsDigits: flow.sms.code.length,
};

/** Вариант «регистрация» при prefers-reduced-motion: экран SMS с введённым кодом. */
const FINAL_SHORT: FlowState = {
  ...INITIAL,
  screen: 1,
  phoneDigits: PHONE_LENGTH,
  smsDigits: flow.sms.code.length,
  smsSuggestion: true,
};

/**
 * Какую часть флоу играет телефон: full — весь онбординг (превью на главной),
 * registration — номер и SMS, passcode — только установка кода доступа.
 */
export type OnboardingFlowPart = "full" | "registration" | "passcode";

interface Timeline {
  start: FlowState;
  events: FlowEvent[];
  loopMs: number;
}

function buildTimeline(part: OnboardingFlowPart): Timeline {
  const events: FlowEvent[] = [];
  const passcode = part === "passcode";
  const shift = passcode ? PASSCODE_SHIFT_MS : 0;
  const start = passcode ? INITIAL_PASSCODE : INITIAL;
  // В варианте passcode всё до экрана кода срезается, остальное сдвигается к началу цикла.
  const add = (at: number, apply: FlowEvent["apply"]) => {
    if (at - shift >= 0) events.push({ at: at - shift, apply });
  };
  const press = (state: FlowState, digit: number) => ({
    key: flow.pin.code[digit],
    n: (state.press?.n ?? 0) + 1,
  });

  let at = TYPE_START_MS;
  for (let i = 0; i < PHONE_LENGTH; i++) {
    at += TYPE_STEP_MS + TYPE_JITTER_MS[i % TYPE_JITTER_MS.length];
    add(at, (s) => ({ ...s, phoneDigits: i + 1 }));
  }

  add(TAP_AT_MS, (s) => ({ ...s, tap: s.tap + 1 }));
  add(SMS_PUSH_AT_MS, (s) => ({ ...s, screen: 1, timer: flow.sms.timerFrom }));
  for (
    let tick = 1;
    SMS_PUSH_AT_MS + tick * TIMER_TICK_MS < PIN_PUSH_AT_MS + PUSH_MS;
    tick++
  ) {
    add(SMS_PUSH_AT_MS + tick * TIMER_TICK_MS, (s) => ({
      ...s,
      timer: flow.sms.timerFrom - tick,
    }));
  }
  for (let i = 0; i < flow.sms.code.length; i++) {
    add(SMS_TYPE_START_MS + i * SMS_TYPE_STEP_MS, (s) => ({
      ...s,
      smsDigits: i + 1,
    }));
  }
  add(BANNER_IN_AT_MS, (s) => ({ ...s, banner: true }));
  add(SMS_SUGGESTION_AT_MS, (s) => ({ ...s, smsSuggestion: true }));
  add(BANNER_OUT_AT_MS, (s) => ({ ...s, banner: false }));

  const fadeOutAt =
    part === "registration" ? SHORT_FADE_OUT_AT_MS : FADE_OUT_AT_MS;
  add(fadeOutAt, (s) => ({ ...s, whiteout: true }));
  // Под белым: новое дерево в начальном состоянии, белый сразу начинает уходить (FADE_IN_MS).
  add(fadeOutAt + FADE_OUT_MS, (s) => ({ ...start, cycle: s.cycle + 1 }));
  const loopMs = fadeOutAt + FADE_OUT_MS + FADE_IN_MS - shift;

  if (part !== "registration") {
    add(PIN_PUSH_AT_MS, (s) => ({ ...s, screen: 2 }));
    for (let i = 0; i < CODE_LENGTH; i++) {
      add(PIN_START_MS + i * PIN_STEP_MS, (s) => ({
        ...s,
        pin1: i + 1,
        press: press(s, i),
      }));
    }
    add(REPEAT_AT_MS, (s) => ({ ...s, pinStage: "repeat" }));
    for (let i = 0; i < CODE_LENGTH; i++) {
      add(REPEAT_START_MS + i * PIN_STEP_MS, (s) => ({
        ...s,
        pin2: i + 1,
        press: press(s, i),
      }));
    }
    add(SUCCESS_AT_MS, (s) => ({ ...s, pinStage: "success" }));
  }

  // События после конца цикла (тики таймера) не нужны.
  return {
    start,
    events: events.filter((e) => e.at < loopMs).sort((a, b) => a.at - b.at),
    loopMs,
  };
}

const TIMELINES: Record<OnboardingFlowPart, Timeline> = {
  full: buildTimeline("full"),
  registration: buildTimeline("registration"),
  passcode: buildTimeline("passcode"),
};

/** prefers-reduced-motion: последний кадр каждого варианта. */
const FINALS: Record<OnboardingFlowPart, FlowState> = {
  full: FINAL,
  registration: FINAL_SHORT,
  passcode: FINAL,
};

/** Часы цикла: идут, только пока running; события таймлайна применяются пачкой за кадр. */
function useFlowTimeline(
  running: boolean,
  { start, events: TIMELINE, loopMs: LOOP_MS }: Timeline,
) {
  const [state, setState] = useState<FlowState>(start);
  const clock = useRef({ t: 0, next: 0 });

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const c = clock.current;
      c.t += Math.min(now - last, MAX_FRAME_MS);
      last = now;
      const due: FlowEvent[] = [];
      for (;;) {
        if (c.next < TIMELINE.length && TIMELINE[c.next].at <= c.t) {
          due.push(TIMELINE[c.next]);
          c.next += 1;
        } else if (c.t >= LOOP_MS) {
          c.t -= LOOP_MS;
          c.next = 0;
        } else {
          break;
        }
      }
      if (due.length > 0)
        setState((s) => due.reduce((acc, event) => event.apply(acc), s));
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, TIMELINE, LOOP_MS]);

  return state;
}

/* ───────────────────────── Компонент ───────────────────────── */

/**
 * Первый телефон карточки idpay «Онбординг»: зацикленный флоу регистрации
 * (Figma tLMCldCaWlKblZclby6JBQ 2459:16273). Экраны собраны вёрсткой, иконки —
 * SVG, системная клавиатура — статичная картинка. Рамка, статус-бар и Dynamic
 * Island не двигаются. Анимация идёт, только пока телефон виден; при
 * prefers-reduced-motion показан последний экран без движения.
 * part="registration" — флоу заканчивается на экране SMS (без «Установите код доступа»):
 * после кода экран уходит в белый там, где был бы переход дальше, и цикл начинается заново.
 * part="passcode" — только экран кода доступа: ввод, повтор, успех, белый и снова.
 * Заполняет родителя (absolute inset-0): размеры задаёт обёртка карточки.
 */
export function OnboardingFlowAnimation({
  alt,
  part = "full",
}: {
  alt: string;
  part?: OnboardingFlowPart;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: IN_VIEW_AMOUNT });
  const reduceMotion = useReducedMotion() === true;
  const running = inView && !reduceMotion;
  const live = useFlowTimeline(running, TIMELINES[part]);
  const state = reduceMotion ? FINALS[part] : live;

  return (
    <div
      ref={ref}
      role="img"
      aria-label={alt}
      data-paused={running ? undefined : ""}
      className="@container absolute inset-0 flex items-center select-none"
    >
      <MotionConfig reducedMotion="user">
        <div
          aria-hidden
          className="relative w-full"
          style={
            {
              "--u": `calc(100cqw / ${PHONE_W})`,
              aspectRatio: PHONE_ASPECT,
            } as CSSProperties
          }
        >
          <PhoneFrame />
          <div
            className="absolute overflow-hidden bg-flow-screen font-app text-flow-ink"
            style={{
              left: u(BEZEL),
              top: u(BEZEL),
              width: u(SCREEN_W),
              height: u(SCREEN_H),
              borderRadius: u(SCREEN_RADIUS),
              // Текст в макете — SF Pro Display. На странице он мельче 8px, и системный шрифт
              // сам взял бы «текстовую» оптику (шире трекинг) — фиксируем дисплейную.
              fontOpticalSizing: "none",
              fontVariationSettings: DISPLAY_OPTICAL_SIZE,
            }}
          >
            {/* Экраны и клавиатура пересоздаются на каждом цикле — под белым, без анимаций. */}
            <div key={state.cycle} className="absolute inset-0">
              <PushScreen index={0} current={state.screen}>
                <PhoneScreen state={state} />
              </PushScreen>
              <PushScreen index={1} current={state.screen}>
                <SmsScreen state={state} />
              </PushScreen>
              <PushScreen index={2} current={state.screen}>
                <PinScreen state={state} />
              </PushScreen>
              <Keyboard
                screen={state.screen}
                phoneDigits={state.phoneDigits}
                smsDigits={state.smsDigits}
                smsSuggestion={state.smsSuggestion}
              />
              <SmsBanner visible={state.banner} />
            </div>

            <motion.div
              aria-hidden
              className="absolute inset-0 bg-flow-screen"
              initial={false}
              animate={{ opacity: state.whiteout ? 1 : 0 }}
              transition={{
                duration: ms(state.whiteout ? FADE_OUT_MS : FADE_IN_MS),
                ease: "easeInOut",
              }}
            />

            <StatusBar />
          </div>
        </div>
      </MotionConfig>
    </div>
  );
}

/* ───────────────────────── Рамка и статус-бар (статичные) ───────────────────────── */

export function PhoneFrame() {
  return (
    <>
      {/* Серебристый ободок: светлая заливка, тёмный край и мягкая тень внутрь */}
      <div
        className="absolute inset-0 bg-flow-rim"
        style={{
          borderRadius: u(PHONE_RADIUS),
          boxShadow: `inset 0 0 0 ${u(0.6)} var(--flow-rim-edge), inset 0 0 ${u(3)} ${u(1)} rgb(0 0 0 / 0.2)`,
        }}
      />
      {/* Чёрная рамка с тонким серым бликом у внешнего края */}
      <div
        className="absolute bg-flow-bezel"
        style={{
          inset: u(RIM),
          borderRadius: u(BEZEL_RADIUS),
          boxShadow: `inset 0 0 0 ${u(0.6)} var(--flow-bezel), inset 0 0 0 ${u(1.9)} var(--flow-bezel-ring)`,
        }}
      />
    </>
  );
}

export function StatusBar() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0">
      <p
        className="text-center font-semibold"
        style={{ ...box(0, 21, 129, 22), ...type(17, 22) }}
      >
        {flow.statusTime}
      </p>
      <div
        className="absolute flex items-center"
        style={{ left: u(268.4), top: u(21), height: u(22), gap: u(7) }}
      >
        <Icon src={flow.icons.cellular} width={19.2} height={12.226} />
        <Icon src={flow.icons.wifi} width={17.142} height={12.328} />
        <Icon src={flow.icons.battery} width={27.328} height={13} />
      </div>
      {/* Dynamic Island 118.7×34.6 с двумя «линзами» */}
      <div
        className="absolute rounded-full bg-flow-bezel"
        style={box(128, 12.6, 118.7, 34.6)}
      >
        <span
          className="absolute rounded-full"
          style={{
            ...box(12, 12.3, 10, 10),
            backgroundImage: "var(--flow-lens)",
          }}
        />
        <span
          className="absolute rounded-full"
          style={{
            ...box(89.5, 12.3, 10, 10),
            backgroundImage: "var(--flow-lens)",
          }}
        />
      </div>
    </div>
  );
}

/* ───────────────────────── Общие детали ───────────────────────── */

/** SVG-иконка из макета в своём размере (точки). */
function Icon({
  src,
  width,
  height,
  style,
}: {
  src: string;
  width: number;
  height: number;
  style?: CSSProperties;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- вектор из макета, оптимизатор не нужен
    <img
      src={src}
      alt=""
      width={width}
      height={height}
      draggable={false}
      className="block max-w-none shrink-0"
      style={{ width: u(width), height: u(height), ...style }}
    />
  );
}

/** Экран в стеке навигации: справа → в центре → на 30% влево с затемнением. */
function PushScreen({
  index,
  current,
  children,
}: {
  index: number;
  current: Screen;
  children: ReactNode;
}) {
  const x = index < current ? PUSH_PARALLAX : index === current ? "0%" : "100%";
  return (
    <motion.div
      className="absolute inset-0 bg-flow-screen will-change-transform"
      initial={false}
      animate={{ x }}
      transition={{ duration: ms(PUSH_MS), ease: PUSH_EASE }}
      transformTemplate={gpu}
    >
      {children}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-flow-dim"
        initial={false}
        animate={{ opacity: index < current ? PUSH_DIM : 0 }}
        transition={{ duration: ms(PUSH_MS), ease: PUSH_EASE }}
      />
    </motion.div>
  );
}

function BackButton() {
  return (
    <Icon
      src={flow.icons.back}
      width={44}
      height={44}
      style={{ position: "absolute", left: u(16), top: u(51.5) }}
    />
  );
}

/** Курсор 1pt; blink — мигает (opacity 1 ↔ 0 по 500 мс, steps), иначе горит. */
function Caret({ height, blink }: { height: number; blink: boolean }) {
  return (
    <span
      aria-hidden
      className={`block shrink-0 rounded-full bg-flow-ink ${blink ? "flow-caret-blink" : ""}`}
      style={{ width: u(1), height: u(height) }}
    />
  );
}

/**
 * Цифровая клавиатура iOS поверх экранов: одна и та же на вводе номера (клавиши нажимаются)
 * и на SMS (подсказка с кодом, клавиша ⌫). Уезжает вниз на экране кода доступа.
 */
function Keyboard({
  screen,
  phoneDigits,
  smsDigits,
  smsSuggestion,
}: {
  screen: Screen;
  phoneDigits: number;
  smsDigits: number;
  smsSuggestion: boolean;
}) {
  return (
    <motion.div
      aria-hidden
      className="absolute inset-x-0 bottom-0 will-change-transform"
      style={{ height: u(flow.keyboards.phoneHeight) }}
      initial={false}
      animate={{ y: screen === 2 ? "100%" : "0%" }}
      transition={{ duration: ms(KEYBOARD_HIDE_MS), ease: PUSH_EASE }}
      transformTemplate={gpu}
    >
      <PhonePad
        sms={screen !== 0}
        phoneDigits={phoneDigits}
        smsDigits={smsDigits}
        smsSuggestion={smsSuggestion}
      />
    </motion.div>
  );
}

/*
 * Цифровая клавиатура (Figma 2184:10231), в точках: 375×346 от y 466, сверху 8,
 * подсказка ~36, сетка 381×228 (на ~3pt шире экрана с каждой стороны, как в макете)
 * с отступом 10 сверху и 74 снизу. Клавиша 123×50, радиус 8.5, зазор 6.
 * Цифра — SF Pro Display Regular 23/23 на 12.77% высоты, буквы — SF Pro Text Bold 10, трекинг 2
 * (в макете на 63.04%; в браузере базовая линия SF ниже, поэтому 33.1 — сверено с экспортом).
 */
// Контейнер клавиатуры в макете стоит на x −0.5, сетка 381 по центру его 361.5 → левый край −3.5
const PAD_GRID_LEFT = -3.5;
/** Верх первого ряда клавиш: 8 + подсказка 36 + 10 */
const PAD_GRID_TOP = 54;
const PHONE_KEY_W = 123;
const PHONE_KEY_H = 50;
const PHONE_KEY_GAP = 6;
const TEXT_OPTICAL_SIZE = '"opsz" 17';

function PhonePad({
  sms,
  phoneDigits,
  smsDigits,
  smsSuggestion,
}: {
  sms: boolean;
  phoneDigits: number;
  smsDigits: number;
  /** На SMS плашка с кодом появляется только после пуша */
  smsSuggestion: boolean;
}) {
  const { rows } = flow.phone.keyboard;
  // Нажатие — последняя введённая цифра: номера на первом экране, кода из SMS на втором.
  // pressKey меняется с каждой цифрой — вспышка повторяется и на одинаковых цифрах подряд.
  const [pressed, pressKey] = sms
    ? [smsDigits > 0 ? flow.sms.code[smsDigits - 1] : null, `sms-${smsDigits}`]
    : [
        phoneDigits > 0 ? flow.phone.digits[phoneDigits - 1] : null,
        `phone-${phoneDigits}`,
      ];
  const swap = { duration: ms(KEYBOARD_SWAP_MS), ease: "easeOut" } as const;

  return (
    <div
      className="absolute inset-0 bg-flow-keyboard"
      style={{
        borderRadius: `${u(27)} ${u(27)} ${u(32)} ${u(32)}`,
        // Обводка 1px #ffffffb3 и светлая внутренняя тень сверху, как в макете
        boxShadow: `inset 0 0 0 ${u(1)} rgb(255 255 255 / 0.7), inset 0 ${u(1)} ${u(2)} 0 #ffffff`,
      }}
    >
      {/* Подсказка автозаполнения с разделителями по краям; на SMS номер гаснет, код появляется после пуша */}
      <div
        className="absolute flex items-center"
        style={{ ...box(-14, 8, 402, 36), padding: `0 ${u(34)}` }}
      >
        <span
          className="block shrink-0 bg-flow-key-divider"
          style={{ width: u(1), height: u(18) }}
        />
        <span className="relative grid min-w-0 flex-1 self-stretch">
          {[flow.phone.keyboard.suggestion, flow.sms.keyboardSuggestion].map(
            (suggestion, i) => (
              <motion.span
                key={suggestion.label}
                className="col-start-1 row-start-1 flex flex-col items-center justify-center text-flow-key-suggestion"
                style={{ gap: u(1) }}
                initial={false}
                animate={{
                  opacity: (i === 0 ? !sms : sms && smsSuggestion) ? 1 : 0,
                }}
                transition={swap}
              >
                <span style={{ fontSize: u(13), lineHeight: "normal" }}>
                  {suggestion.label}
                </span>
                <span
                  style={{
                    fontSize: u(16),
                    lineHeight: "normal",
                    letterSpacing: u(-0.32),
                  }}
                >
                  {suggestion.value}
                </span>
              </motion.span>
            ),
          )}
        </span>
        <span
          className="block shrink-0 bg-flow-key-divider"
          style={{ width: u(1), height: u(18) }}
        />
      </div>

      <div
        className="absolute grid grid-cols-3"
        style={{
          ...box(
            PAD_GRID_LEFT,
            PAD_GRID_TOP,
            PHONE_KEY_W * 3 + PHONE_KEY_GAP * 2,
          ),
          gap: u(PHONE_KEY_GAP),
        }}
      >
        {rows.flat().map((key, i) =>
          key === null ? (
            // Пустая клетка без фона; справа внизу на SMS — ⌫ на фоне клавиатуры
            <span
              key={i}
              className="flex items-center justify-center text-flow-key-ink"
              style={{ height: u(PHONE_KEY_H) }}
            >
              {i === rows.flat().length - 1 && (
                <motion.span
                  initial={false}
                  animate={{ opacity: sms ? 1 : 0 }}
                  transition={swap}
                >
                  <DeleteLeftIcon />
                </motion.span>
              )}
            </span>
          ) : (
            <span
              key={i}
              className="relative overflow-hidden bg-flow-key text-center text-flow-key-ink"
              style={{ height: u(PHONE_KEY_H), borderRadius: u(8.5) }}
            >
              {pressed === key.digit && (
                <motion.span
                  key={pressKey}
                  className="absolute inset-0 bg-flow-key-pressed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{
                    duration: ms(PHONE_KEY_PRESS_MS),
                    times: [0, 0.25, 1],
                    ease: "easeOut",
                  }}
                />
              )}
              <span
                className="absolute inset-x-0 block"
                style={{
                  top: u(7.4),
                  fontSize: u(23),
                  lineHeight: u(23),
                  letterSpacing: u(0.2912),
                }}
              >
                {key.digit}
              </span>
              {key.letters && (
                <span
                  className="absolute inset-x-0 block font-bold"
                  style={{
                    top: u(33.1),
                    fontSize: u(10),
                    lineHeight: "normal",
                    letterSpacing: u(2),
                    fontVariationSettings: TEXT_OPTICAL_SIZE,
                  }}
                >
                  {key.letters}
                </span>
              )}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

/** Иконка «стереть» в духе SF Symbols delete.left (контур), цвет — currentColor. */
function DeleteLeftIcon() {
  return (
    <svg
      viewBox="0 0 24 18"
      fill="none"
      style={{ display: "block", width: u(24), height: u(18) }}
    >
      <path
        d="M8.2 1.5H19.6A2.9 2.9 0 0 1 22.5 4.4V13.6A2.9 2.9 0 0 1 19.6 16.5H8.2A2.2 2.2 0 0 1 6.5 15.7L2 10.3A2 2 0 0 1 2 7.7L6.5 2.3A2.2 2.2 0 0 1 8.2 1.5Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <path
        d="M10.6 5.9L16.2 11.5M16.2 5.9L10.6 11.5"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Баннер iOS «Сообщения» с кодом из СМС: под Dynamic Island, поверх экрана, под статус-баром. */
function SmsBanner({ visible }: { visible: boolean }) {
  const n = flow.sms.notification;
  return (
    <motion.div
      className="absolute flex items-center bg-flow-banner text-flow-banner-text will-change-transform"
      style={{
        ...box(BANNER_LEFT, BANNER_TOP, SCREEN_W - 2 * BANNER_LEFT, BANNER_H),
        gap: u(10),
        paddingLeft: u(14),
        paddingRight: u(22),
        borderRadius: u(BANNER_RADIUS),
      }}
      initial={false}
      animate={visible ? { y: "0%", opacity: 1 } : { y: "-100%", opacity: 0 }}
      transition={{
        duration: ms(visible ? BANNER_IN_MS : BANNER_OUT_MS),
        ease: PUSH_EASE,
      }}
      transformTemplate={gpu}
    >
      <Icon src={flow.icons.pushIcon} width={38} height={38} />
      {/* SF 15/20 со сжатым трекингом — подогнано по экспорту макета (до ~0.5pt) */}
      <div
        className="flex min-w-0 flex-1 flex-col"
        style={{ marginTop: u(BANNER_TEXT_SHIFT) }}
      >
        <p className="flex items-baseline justify-between" style={type(15, 20)}>
          <span className="font-semibold" style={{ letterSpacing: u(-0.9) }}>
            {n.sender}
          </span>
          <span
            className="text-flow-banner-muted"
            style={{ letterSpacing: u(-0.95) }}
          >
            {n.time}
          </span>
        </p>
        <p style={{ ...type(15, 20), letterSpacing: u(-0.85) }}>{n.text}</p>
      </div>
    </motion.div>
  );
}

/* ───────────────────────── Экран 1–2: номер телефона ───────────────────────── */

function formatPhone(count: number) {
  const digits = flow.phone.digits.slice(0, count);
  const parts: string[] = [];
  let from = 0;
  for (const size of flow.phone.groups) {
    if (from >= digits.length) break;
    parts.push(digits.slice(from, from + size));
    from += size;
  }
  return parts.join(" ");
}

function PhoneScreen({ state }: { state: FlowState }) {
  const typed = state.phoneDigits;
  const complete = typed === PHONE_LENGTH;
  const typing = typed > 0 && !complete;
  const [button, animateButton] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    if (state.tap === 0) return;
    animateButton(
      button.current,
      { scale: [1, TAP_PRESS_SCALE, 1] },
      { duration: ms(TAP_PRESS_MS), ease: "easeOut" },
    );
  }, [state.tap, animateButton, button]);

  return (
    <>
      <p
        className="text-center font-medium"
        style={{ ...box(0, 112, SCREEN_W), ...type(18, 24) }}
      >
        {flow.phone.title}
      </p>

      <div
        className="flex items-center"
        style={{ ...box(40, 152, 296), gap: u(8) }}
      >
        {/* Код страны */}
        <div
          className="flex shrink-0 items-center bg-flow-field"
          style={{
            padding: `${u(14)} ${u(16)}`,
            gap: u(8),
            borderRadius: u(20),
            boxShadow: `inset 0 0 ${u(12)} 0 var(--flow-chip-shadow)`,
          }}
        >
          <Icon src={flow.icons.flag} width={20} height={20} />
          <span className="font-medium" style={type(16, 24)}>
            {flow.phone.countryCode}
          </span>
        </div>

        {/* Поле номера */}
        <div
          className="flex min-w-0 flex-1 items-center justify-between bg-flow-field"
          style={{
            padding: `${u(14)} ${u(10)} ${u(14)} ${u(16)}`,
            borderRadius: u(20),
          }}
        >
          <div
            className="flex items-center whitespace-pre font-medium"
            style={type(16, 24)}
          >
            {typed === 0 ? (
              <>
                <Caret height={24} blink />
                <span className="text-flow-placeholder">
                  {flow.phone.placeholder}
                </span>
              </>
            ) : (
              <>
                <span>{formatPhone(typed)}</span>
                <Caret height={24} blink={!typing} />
              </>
            )}
          </div>
          <span
            className="relative block shrink-0"
            style={{ width: u(24), height: u(24) }}
          >
            <AnimatePresence initial={false}>
              {typed > 0 && (
                <motion.span
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-flow-clear"
                  initial={{ opacity: 0, scale: CLEAR_IN_SCALE }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: ms(CLEAR_IN_MS), ease: "easeOut" }}
                >
                  <Icon src={flow.icons.clear} width={8} height={8} />
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </div>
      </div>

      {/* «Продолжить»: цвет — CSS-переход, тап — scale и круг-след */}
      <motion.div
        ref={button}
        className={`flex items-center justify-center overflow-hidden font-medium transition-colors ease-out motion-reduce:transition-none ${
          complete
            ? "bg-flow-button text-flow-button-text"
            : "bg-flow-button-disabled text-flow-button-disabled-text"
        }`}
        style={{
          ...box(16, 394, 343, 52),
          ...type(16, 24),
          borderRadius: u(16),
          transitionDuration: `${BUTTON_COLOR_MS}ms`,
        }}
      >
        {state.tap > 0 && (
          <motion.span
            key={state.tap}
            aria-hidden
            className="absolute rounded-full bg-flow-ripple"
            style={box(TAP_POINT.x - 30, TAP_POINT.y - 30, 60, 60)}
            initial={{ scale: 0.2, opacity: 1 }}
            animate={{ scale: 2.4, opacity: 0 }}
            transition={{ duration: ms(TAP_RIPPLE_MS), ease: "easeOut" }}
          />
        )}
        <span className="relative">{flow.phone.button}</span>
      </motion.div>
    </>
  );
}

/* ───────────────────────── Экран 3–4: SMS-код ───────────────────────── */

function MaskDots() {
  return (
    <span className="flex shrink-0" style={{ gap: u(3) }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="block rounded-full bg-flow-muted"
          style={{ width: u(4), height: u(4) }}
        />
      ))}
    </span>
  );
}

function SmsScreen({ state }: { state: FlowState }) {
  const seconds = String(Math.max(state.timer, 0)).padStart(2, "0");
  return (
    <>
      <BackButton />
      <div
        className="flex flex-col items-center"
        style={{ ...box(42, 112, 276), gap: u(12) }}
      >
        <p className="w-full text-center font-semibold" style={type(18, 24)}>
          {flow.sms.title}
        </p>
        <div
          className="flex w-full flex-col items-center text-flow-muted"
          style={{ ...type(16, 24), gap: u(3) }}
        >
          <p
            className="flex w-full items-center whitespace-nowrap"
            style={{ gap: u(6) }}
          >
            <span>{flow.sms.sentTo}</span>
            <span className="flex items-center" style={{ gap: u(6) }}>
              <span>{flow.sms.maskedPrefix}</span>
              <MaskDots />
              <MaskDots />
              <span>{flow.sms.maskedSuffix}</span>
            </span>
          </p>
          <p className="w-full text-center">{flow.sms.validity}</p>
        </div>
      </div>

      {/* Четыре ячейки 34×42 через 10pt; активная — темнее, с мигающим курсором */}
      <div className="flex" style={{ ...box(104, 223, 166, 42), gap: u(10) }}>
        {Array.from(flow.sms.code, (digit, i) => {
          const filled = i < state.smsDigits;
          const active = i === state.smsDigits;
          return (
            <span
              key={i}
              className={`relative flex shrink-0 items-center justify-center overflow-hidden transition-colors ease-out motion-reduce:transition-none ${
                active ? "bg-flow-field-active" : "bg-flow-field"
              }`}
              style={{
                width: u(34),
                height: u(42),
                borderRadius: u(10),
                transitionDuration: `${SMS_CELL_COLOR_MS}ms`,
              }}
            >
              {active && <Caret height={15} blink />}
              {filled && (
                <motion.span
                  className="block font-semibold"
                  style={type(16, 24)}
                  initial={{ opacity: 0, y: SMS_DIGIT_RISE }}
                  animate={{ opacity: 1, y: "0%" }}
                  transition={{
                    duration: ms(SMS_DIGIT_IN_MS),
                    ease: "easeOut",
                  }}
                >
                  {digit}
                </motion.span>
              )}
            </span>
          );
        })}
      </div>

      <p
        className="text-center text-flow-muted tabular-nums"
        style={{ ...box(0, 326, SCREEN_W), ...type(14, 18) }}
      >
        {flow.sms.resend} 00:{seconds}
      </p>
    </>
  );
}

/* ───────────────────────── Экраны 5–7: код доступа ───────────────────────── */

const DOT = 16;
const DOT_PITCH = 34;
const DOTS_LEFT = (SCREEN_W - (DOT_PITCH * 3 + DOT)) / 2;
/** Один ряд — по центру между будущими двумя; два ряда — через 24pt. */
const DOTS_SINGLE_TOP = 231.5;
const DOTS_SECOND_TOP = 247.5;
const DOTS_SHIFT = "-150%"; // 24pt вверх от высоты ряда 16pt
const PAD_LEFT = 31.4;
const PAD_TOP = 323.4;
const PAD_KEY_W = 104.4;
const PAD_KEY_H = 92;
/** Круглая клавиша пада: 78pt (как у клавиш кода в iOS; ряды идут через 92, колонки через 104). */
const PAD_CIRCLE = 78;

function PinDots({
  filled,
  stage,
  offset,
}: {
  filled: number;
  stage: PinStage;
  offset: number;
}) {
  return (
    <>
      {Array.from({ length: CODE_LENGTH }, (_, i) => {
        const order = offset + i;
        const success = stage === "success";
        const color = success
          ? "bg-flow-success"
          : i < filled
            ? "bg-flow-ink"
            : "bg-flow-field-active";
        return (
          <motion.span
            key={i}
            className={`absolute block rounded-full transition-colors ease-out motion-reduce:transition-none ${color}`}
            style={{
              ...box(i * DOT_PITCH, 0, DOT, DOT),
              transitionDuration: `${success ? SUCCESS_POP_MS : DOT_COLOR_MS}ms`,
              transitionDelay: success
                ? `${order * SUCCESS_STAGGER_MS}ms`
                : "0ms",
            }}
            initial={false}
            animate={{ scale: success ? [1, SUCCESS_POP_SCALE, 1] : 1 }}
            transition={{
              duration: ms(SUCCESS_POP_MS),
              delay: success ? ms(order * SUCCESS_STAGGER_MS) : 0,
              ease: "easeOut",
            }}
          />
        );
      })}
    </>
  );
}

function PinScreen({ state }: { state: FlowState }) {
  const { pinStage: stage } = state;
  const twoRows = stage !== "set";
  const padVisible = state.screen === 2;

  return (
    <>
      <BackButton />

      {/* Заголовки лежат друг на друге и сменяются crossfade */}
      {(Object.keys(flow.pin.titles) as PinStage[]).map((key) => (
        <motion.p
          key={key}
          className="text-center font-semibold"
          style={{ ...box(0, 112, SCREEN_W), ...type(18, 24) }}
          initial={false}
          animate={{ opacity: key === stage ? 1 : 0 }}
          transition={{ duration: ms(TITLE_FADE_MS), ease: "easeInOut" }}
        >
          {flow.pin.titles[key]}
        </motion.p>
      ))}

      <motion.div
        className="will-change-transform"
        style={box(DOTS_LEFT, DOTS_SINGLE_TOP, DOT_PITCH * 3 + DOT, DOT)}
        initial={false}
        animate={{ y: twoRows ? DOTS_SHIFT : "0%" }}
        transition={{ duration: ms(DOTS_SHIFT_MS), ease: PUSH_EASE }}
        transformTemplate={gpu}
      >
        <PinDots filled={state.pin1} stage={stage} offset={0} />
      </motion.div>
      <motion.div
        style={box(DOTS_LEFT, DOTS_SECOND_TOP, DOT_PITCH * 3 + DOT, DOT)}
        initial={false}
        animate={{ opacity: twoRows ? 1 : 0 }}
        transition={{ duration: ms(TITLE_FADE_MS), ease: "easeOut" }}
      >
        <PinDots filled={state.pin2} stage={stage} offset={CODE_LENGTH} />
      </motion.div>

      {/* Цифровой пад: строки проявляются по очереди при входе на экран */}
      <div
        style={box(
          PAD_LEFT,
          PAD_TOP,
          PAD_KEY_W * 3,
          PAD_KEY_H * flow.pin.pad.length,
        )}
      >
        {flow.pin.pad.map((row, r) => (
          <motion.div
            key={r}
            className="flex"
            style={{ height: u(PAD_KEY_H) }}
            initial={false}
            animate={{ opacity: padVisible ? 1 : 0 }}
            transition={{
              duration: ms(PAD_ROW_IN_MS),
              delay: padVisible
                ? ms(PAD_ROW_DELAY_MS + r * PAD_ROW_STAGGER_MS)
                : 0,
              ease: "easeOut",
            }}
          >
            {row.map((key, c) => (
              <span
                key={c}
                className="flex items-center justify-center"
                style={{ width: u(PAD_KEY_W) }}
              >
                {/* Ровный круг: ширина + aspect-ratio 1 + радиус 50%; вспышка внутри и обрезана им */}
                <span
                  className="relative flex shrink-0 items-center justify-center overflow-hidden"
                  style={{
                    width: u(PAD_CIRCLE),
                    aspectRatio: "1",
                    borderRadius: "50%",
                  }}
                >
                  {key !== null && state.press?.key === key && (
                    <motion.span
                      key={state.press.n}
                      aria-hidden
                      className="absolute inset-0 bg-flow-field-active"
                      style={{ borderRadius: "50%" }}
                      initial={{ opacity: 1 }}
                      animate={{ opacity: 0 }}
                      transition={{
                        delay: ms(KEY_FLASH_MS),
                        duration: ms(KEY_FLASH_OUT_MS),
                        ease: "easeOut",
                      }}
                    />
                  )}
                  {key === "back" ? (
                    <motion.span
                      className="relative block"
                      initial={false}
                      animate={{ opacity: stage === "success" ? 0 : 1 }}
                      transition={{
                        duration: ms(BACKSPACE_OUT_MS),
                        ease: "easeOut",
                      }}
                    >
                      <Icon src={flow.icons.backspace} width={21} height={16} />
                    </motion.span>
                  ) : (
                    key !== null && (
                      // Строка = кеглю: у SF центр заглавных совпадает с центром строки — цифра в центре круга
                      <span
                        className="relative block font-semibold"
                        style={type(33, 33)}
                      >
                        {key}
                      </span>
                    )
                  )}
                </span>
              </span>
            ))}
          </motion.div>
        ))}
      </div>

      <span
        className="block rounded-full bg-flow-ink"
        style={box(120.5, 798.5, 134, 5)}
      />
    </>
  );
}
