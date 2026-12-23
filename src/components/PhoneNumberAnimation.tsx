"use client";

import { MotionConfig, motion, useInView } from "framer-motion";
import { Fragment, useRef, type CSSProperties } from "react";

import {
  BEZEL,
  Caret,
  DISPLAY_OPTICAL_SIZE,
  IN_VIEW_AMOUNT,
  Icon,
  PHONE_ASPECT,
  PHONE_KEY_GAP,
  PHONE_KEY_H,
  PHONE_W,
  PhoneFrame,
  PhoneKeyLabel,
  SCREEN_H,
  SCREEN_RADIUS,
  SCREEN_W,
  StatusBar,
  box,
  ms,
  type,
  u,
  useFlowTimeline,
  type FlowEvent,
  type Timeline,
} from "@/components/OnboardingFlowAnimation";
import { phoneNumber as data } from "@/data/phone-number";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/* ───────────────────────── Тайминги (мс) — крутить здесь ───────────────────────── */

/** Пустой экран с мигающим курсором до первой цифры. */
const EMPTY_MS = 1000;
/** Шаг между цифрами и разброс к нему (фиксированный — цикл всегда одинаковый). */
const TYPE_STEP_MS = 180;
const TYPE_JITTER_MS = [18, -26, 32, -12, 24, -30, 10, 28, -20];
/** Клавиша подсвечена и уменьшена KEY_HOLD_MS, потом отпускается. */
const KEY_HOLD_MS = 100;
const KEY_RELEASE_MS = 60;
const KEY_SCALE = 0.94;
/** «Продолжить»: серый → фиолетовый после последней цифры. */
const BUTTON_COLOR_MS = 250;
/** Пауза на активной кнопке, затем экран уходит в белый и цикл начинается заново. */
const HOLD_MS = 2000;
const FADE_OUT_MS = 600;
const FADE_IN_MS = 400;

/* ───────────────────────── Таймлайн ───────────────────────── */

interface TypingState {
  /** Номер цикла: под белым дерево пересоздаётся и встаёт в начало без анимаций. */
  cycle: number;
  typed: number;
  whiteout: boolean;
}

const LENGTH = data.digits.length;
const START: TypingState = { cycle: 0, typed: 0, whiteout: false };
/** prefers-reduced-motion: номер введён, кнопка активна. */
const FINAL: TypingState = { ...START, typed: LENGTH };

function buildTimeline(): Timeline<TypingState> {
  const events: FlowEvent<TypingState>[] = [];
  let at = EMPTY_MS;
  for (let i = 0; i < LENGTH; i++) {
    if (i > 0) at += TYPE_STEP_MS + TYPE_JITTER_MS[(i - 1) % TYPE_JITTER_MS.length];
    events.push({ at, apply: (s) => ({ ...s, typed: i + 1 }) });
  }
  at += BUTTON_COLOR_MS + HOLD_MS;
  events.push({ at, apply: (s) => ({ ...s, whiteout: true }) });
  at += FADE_OUT_MS;
  events.push({ at, apply: (s) => ({ ...START, cycle: s.cycle + 1 }) });
  return { start: START, events, loopMs: at + FADE_IN_MS };
}

const TIMELINE = buildTimeline();

/* ───────────────────────── Компонент ───────────────────────── */

/**
 * Ввод российского номера в карточке «Этап 3. Идентификация» кейса idpay: пустое поле →
 * цифры по одной с нажатием клавиш → кнопка становится активной → белый и снова.
 * Рамка, статус-бар, масштаб (--u от ширины телефона) и часы — общие с
 * OnboardingFlowAnimation. Идёт, только пока телефон виден; при
 * prefers-reduced-motion стоит кадр с введённым номером.
 */
export function PhoneNumberAnimation({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: IN_VIEW_AMOUNT });
  const reduceMotion = useReducedMotion();
  const running = inView && !reduceMotion;
  const live = useFlowTimeline(running, TIMELINE);
  const { cycle, typed, whiteout } = reduceMotion ? FINAL : live;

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
              fontOpticalSizing: "none",
              fontVariationSettings: DISPLAY_OPTICAL_SIZE,
            }}
          >
            <div key={cycle} className="absolute inset-0">
              <NumberScreen typed={typed} />
              <NumberPad typed={reduceMotion ? 0 : typed} />
            </div>

            <motion.div
              className="absolute inset-0 bg-flow-screen"
              initial={false}
              animate={{ opacity: whiteout ? 1 : 0 }}
              transition={{
                duration: ms(whiteout ? FADE_OUT_MS : FADE_IN_MS),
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

/** Пробел между группами маски, точки. */
const MASK_SPACE = 4;

/** Маска «000 000 00 00» посимвольно: у цифры — её номер по порядку, у пробела — null. */
const MASK = Array.from(data.placeholder).map((char, i, chars) =>
  char === " " ? null : chars.slice(0, i).filter((c) => c !== " ").length,
);

/**
 * Номер по слотам: все 10 мест стоят с первого кадра, при вводе в слоте меняются только
 * символ и цвет. Ширина слота — 1ch, цифры табличные; курсор лежит поверх слота
 * и места в строке не занимает, поэтому в поле ничего не двигается.
 */
function NumberMask({ typed }: { typed: number }) {
  const space = <span className="shrink-0" style={{ width: u(MASK_SPACE) }} />;
  // До ввода курсор стоит перед первым слотом, дальше — сразу за последней введённой цифрой
  const caretSlot = Math.max(typed - 1, 0);

  return (
    <div
      className="flex font-medium tabular-nums"
      style={{ ...box(16, 14), ...type(16, 24) }}
    >
      <span data-mask="prefix" className="shrink-0">
        {data.countryCode}
      </span>
      {space}
      {MASK.map((index, i) =>
        index === null ? (
          <Fragment key={i}>{space}</Fragment>
        ) : (
          <span
            key={i}
            data-mask="slot"
            className={`relative flex w-[1ch] shrink-0 justify-center ${
              index < typed ? "text-flow-ink" : "text-flow-placeholder"
            }`}
          >
            {index < typed ? data.digits[index] : "0"}
            {index === caretSlot && (
              <span
                // Новая цифра — новый курсор: во время ввода горит, на паузах мигает
                key={typed}
                className={`absolute top-0 -translate-x-1/2 ${typed === 0 ? "left-0" : "left-full"}`}
              >
                <Caret height={24} blink={typed === 0 || typed === LENGTH} />
              </span>
            )}
          </span>
        ),
      )}
    </div>
  );
}

function NumberScreen({ typed }: { typed: number }) {
  const complete = typed === LENGTH;

  return (
    <>
      <div style={box(12, 52.7)}>
        <Icon src={data.backIcon} width={44} height={44} />
      </div>

      <p
        className="text-center font-semibold"
        style={{ ...box(0, 112, SCREEN_W), ...type(18, 24) }}
      >
        {data.title}
      </p>
      <p
        className="text-center text-flow-secondary"
        style={{ ...box(0, 148, SCREEN_W), ...type(16, 24) }}
      >
        {data.subtitle}
      </p>

      <div
        data-mask="field"
        className="bg-flow-field"
        style={{ ...box(82.5, 197, 210, 52), borderRadius: u(20) }}
      >
        <NumberMask typed={typed} />
        {/* Крестик очистки: в макете есть только у введённого номера */}
        <motion.span
          className="flex items-center justify-center rounded-full bg-flow-clear"
          style={box(178, 14, 24, 24)}
          initial={false}
          animate={typed > 0 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
        >
          <Icon src={data.clearIcon} width={8} height={8} />
        </motion.span>
      </div>

      <div style={box(150.6, 367.4)}>
        <Icon src={data.operators.logos} width={72.66} height={24.7} />
      </div>
      <p
        className="text-center text-flow-secondary"
        style={{ ...box(0, 403, SCREEN_W), ...type(12, 16) }}
      >
        {data.operators.label}
      </p>

      <div
        className={`flex items-center justify-center font-medium transition-colors ease-out motion-reduce:transition-none ${
          complete
            ? "bg-flow-button text-flow-button-text"
            : "bg-flow-button-disabled text-flow-button-disabled-text"
        }`}
        style={{
          ...box(16, 430.6, 343, 52),
          ...type(16, 24),
          borderRadius: u(16),
          transitionDuration: `${BUTTON_COLOR_MS}ms`,
        }}
      >
        {data.button}
      </div>
    </>
  );
}

/** Цифровая клавиатура без подсказки автозаполнения: 375×308 от y 504, клавиши с отступа 16.6. */
function NumberPad({ typed }: { typed: number }) {
  const pressed = typed > 0 ? data.digits[typed - 1] : null;

  return (
    <div
      className="absolute inset-x-0 bottom-0 bg-flow-keyboard"
      style={{
        height: u(308),
        borderRadius: `${u(27)} ${u(27)} ${u(32)} ${u(32)}`,
        boxShadow: `inset 0 0 0 ${u(1)} rgb(255 255 255 / 0.7), inset 0 ${u(1)} ${u(2)} 0 #ffffff`,
      }}
    >
      <div
        className="grid grid-cols-3"
        style={{
          ...box(PHONE_KEY_GAP, 16.6, SCREEN_W - PHONE_KEY_GAP * 2),
          gap: u(PHONE_KEY_GAP),
        }}
      >
        {data.keys.map((key, i) =>
          key === null ? (
            <span key={i} />
          ) : (
            <NumberKey
              key={i}
              digit={key.digit}
              letters={key.letters}
              // Номер нажатия: вспышка повторится, даже если цифры подряд одинаковые
              press={pressed === key.digit ? typed : 0}
            />
          ),
        )}
      </div>
    </div>
  );
}

function NumberKey({
  digit,
  letters,
  press,
}: {
  digit: string;
  letters: string;
  press: number;
}) {
  const total = KEY_HOLD_MS + KEY_RELEASE_MS;
  const timing = {
    duration: ms(total),
    times: [0, KEY_HOLD_MS / total, 1] as number[],
    ease: "easeOut",
  } as const;

  return (
    <motion.span
      // Новое нажатие — новый элемент, анимация играет с начала
      key={press}
      className="relative overflow-hidden bg-flow-key text-center text-flow-key-ink"
      style={{ height: u(PHONE_KEY_H), borderRadius: u(8.5) }}
      initial={press > 0 ? { scale: KEY_SCALE } : false}
      animate={press > 0 ? { scale: [KEY_SCALE, KEY_SCALE, 1] } : { scale: 1 }}
      transition={timing}
    >
      {press > 0 && (
        <motion.span
          className="absolute inset-0 bg-flow-key-pressed"
          initial={{ opacity: 1 }}
          animate={{ opacity: [1, 1, 0] }}
          transition={timing}
        />
      )}
      <PhoneKeyLabel digit={digit} letters={letters} />
    </motion.span>
  );
}
