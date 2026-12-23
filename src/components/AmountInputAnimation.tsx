"use client";

import { useInView } from "framer-motion";
import { useMemo, useRef, type CSSProperties } from "react";

import {
  Caret,
  DISPLAY_OPTICAL_SIZE,
  box,
  type,
  u,
  useFlowTimeline,
  type FlowEvent,
  type Timeline,
} from "@/components/OnboardingFlowAnimation";
import type { PhoneAmountInput } from "@/data/types";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/* ───────────────────────── Тайминги (мс) — крутить здесь ───────────────────────── */

/** Пустое поле: курсор и ₽. С него же начинается цикл. */
const EMPTY_HOLD_MS = 400;
/** Паузы между цифрами: неровный ритм, но одинаковый в каждом цикле. */
const TYPE_STEPS_MS = [220, 185, 255, 200];
/** Сумма набрана целиком. */
const FULL_HOLD_MS = 1500;
const ERASE_STEP_MS = 90;
const KEY_FLASH_MS = 120;

/* ───────────────────────── Геометрия ───────────────────────── */

/*
 * Координаты — в карточке 550×488, как в макете: телефон 287px стоит по центру,
 * его левый верхний угол — 131.5×32. Единица --u — 1px при телефоне 287px,
 * поэтому на любой ширине всё держится за картинку.
 */
const PHONE_W = 287;
const PHONE_X = (550 - PHONE_W) / 2;
const PHONE_Y = 32;
const cardBox = (left: number, top: number, width?: number, height?: number) =>
  box(left - PHONE_X, top - PHONE_Y, width, height);

const PATCH = { left: 162, top: 349, width: 200, height: 26 };
/** Подогнано по пикселям картинки: у «4» есть левый отступ внутри символа. */
const TEXT_X = 166.75;
const TEXT_CENTER_Y = 361.6;
/** 16pt макета в масштабе телефона. */
const FONT_SIZE = 11.18;
const CARET_H = 16.7;
/** Зазор между последней цифрой и курсором, как на картинке. */
const CARET_GAP = 0.6;

/** Клавиши 2, 4 и 5. Левый столбец на картинке начинается за краем экрана — его обрезает SCREEN_LEFT. */
const SCREEN_LEFT = 143.94;
const KEY = { width: 86.2, height: 35, radius: 6 };
const KEY_POSITION: Record<string, { left: number; top: number }> = {
  "2": { left: 231.95, top: 407.8 },
  "4": { left: 141.6, top: 447 },
  "5": { left: 231.95, top: 447 },
};

/* ───────────────────────── Таймлайн ───────────────────────── */

interface AmountState {
  digits: string;
  /** Во время стирания и набора курсор горит ровно. */
  blink: boolean;
  pressed: string | null;
}

const START: AmountState = { digits: "", blink: true, pressed: null };

/** Каждая сумма по очереди: пустое поле → набор по цифре → пауза → стирание по цифре до пустого поля. */
function buildTimeline(amounts: PhoneAmountInput): Timeline<AmountState> {
  const events: FlowEvent<AmountState>[] = [];
  let at = 0;

  for (const amount of amounts) {
    at += EMPTY_HOLD_MS;
    for (let i = 0; i < amount.length; i++) {
      if (i > 0) at += TYPE_STEPS_MS[(i - 1) % TYPE_STEPS_MS.length];
      const digits = amount.slice(0, i + 1);
      events.push(
        { at, apply: () => ({ digits, blink: digits === amount, pressed: amount[i] }) },
        { at: at + KEY_FLASH_MS, apply: (s) => ({ ...s, pressed: null }) },
      );
    }

    at += FULL_HOLD_MS;
    for (let length = amount.length - 1; length >= 0; length--) {
      events.push({ at, apply: () => ({ digits: amount.slice(0, length), blink: length === 0, pressed: null }) });
      if (length > 0) at += ERASE_STEP_MS;
    }
  }

  // Последнее событие — пустое поле, то есть START: цикл замыкается без подмены
  return { start: START, events, loopMs: at };
}

/** «45000» → «45 000», пробел неразрывный. */
const format = (digits: string) => digits.replace(/\B(?=(\d{3})+$)/g, "\u00a0");

/* ───────────────────────── Компонент ───────────────────────── */

/**
 * Ввод суммы поверх статичного экрана «Ввод суммы» (idpay, СБП): заплатка цвета поля
 * закрывает сумму на картинке, сверху — живой текст. Суммы по очереди набираются и стираются
 * по цифрам, клавиши 2, 4 и 5 подсвечиваются. Идёт, только пока поле видно. При prefers-reduced-motion
 * слой скрыт — остаётся сама картинка с суммой 45 000 ₽.
 */
export function AmountInputAnimation({ input, top }: { input: PhoneAmountInput; top: number }) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const inView = useInView(fieldRef, { amount: 0.5 });
  const reduceMotion = useReducedMotion();
  const running = inView && !reduceMotion;
  const timeline = useMemo(() => buildTimeline(input), [input]);
  const { digits, blink, pressed } = useFlowTimeline(running, timeline);
  const key = pressed === null ? undefined : KEY_POSITION[pressed];

  return (
    <div
      aria-hidden
      data-paused={running ? undefined : ""}
      className="@container pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-sbp-phone max-w-full select-none motion-reduce:hidden"
      style={{ top }}
    >
      <div className="absolute inset-0" style={{ "--u": `calc(100cqw / ${PHONE_W})` } as CSSProperties}>
        <div
          ref={fieldRef}
          className="bg-flow-field"
          style={cardBox(PATCH.left, PATCH.top, PATCH.width, PATCH.height)}
        />
        <Amount digits={digits} blink={blink} />

        <div
          className="absolute inset-y-0 right-0 overflow-hidden"
          style={{ left: u(SCREEN_LEFT - PHONE_X) }}
        >
          {key && (
            <div
              className="bg-black/18"
              style={{
                ...box(key.left - SCREEN_LEFT, key.top - PHONE_Y, KEY.width, KEY.height),
                borderRadius: u(KEY.radius),
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Amount({ digits, blink }: { digits: string; blink: boolean }) {
  return (
    <div
      data-amount
      className="flex -translate-y-1/2 items-center font-app font-medium whitespace-nowrap text-flow-ink"
      style={{
        ...cardBox(TEXT_X, TEXT_CENTER_Y),
        ...type(FONT_SIZE, CARET_H),
        fontOpticalSizing: "none",
        fontVariationSettings: DISPLAY_OPTICAL_SIZE,
      }}
    >
      <span>{format(digits)}</span>
      {/* Курсор не занимает места в строке; новая сумма — новый курсор, мигание с начала */}
      <span key={digits} className="relative h-full w-0">
        <span className="absolute top-1/2 -translate-y-1/2" style={{ left: u(CARET_GAP) }}>
          <Caret height={CARET_H} blink={blink} />
        </span>
      </span>
      <span>{"\u00a0₽"}</span>
    </div>
  );
}
