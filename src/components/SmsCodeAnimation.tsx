"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Размеры поля кода на экране SMS в px макета карточки (телефон 309.405px, Figma 7499:3130). */
const CELL = { width: 28.0527, height: 34.6534, radius: 8.2508, gap: 8.2508 };
const DIGIT_SIZE = 13.2;
const CARET = { width: 0.825, height: 12.376 };

/**
 * Время в строке «Запросить новый можно через 00:32»: от левого верхнего угла поля кода.
 * Чёрная подложка закрывает цифры, нарисованные на картинке экрана.
 */
const TIMER = { left: 131.93, top: 84.9, width: 36, height: 16, inset: 1.7, size: 12, tracking: -0.8 };
const TIMER_SECONDS = 32;

/** Длина в px макета → CSS: --s — масштаб экрана (1 на sm+, меньше в мобильном кадре). */
const s = (px: number) => `calc(var(--s) * ${px}px)`;

interface CodeState {
  /** Сколько цифр введено. */
  filled: number;
  /** Цифры гаснут перед новым кругом. */
  clearing: boolean;
}

/** Состояние часов: поле кода и номер круга — с новым кругом таймер начинается заново. */
interface TimelineState extends CodeState {
  round: number;
}

/**
 * Цикл 4.5 с: цифры по одной через 450 мс, пауза ~1.4 с на полном коде,
 * все цифры гаснут за 250 мс, курсор возвращается в первую ячейку.
 */
const LOOP_MS = 4500;
const EVENTS: ReadonlyArray<CodeState & { at: number }> = [
  { at: 600, filled: 1, clearing: false },
  { at: 1050, filled: 2, clearing: false },
  { at: 1500, filled: 3, clearing: false },
  { at: 1950, filled: 4, clearing: false },
  { at: 3350, filled: 4, clearing: true },
  { at: 3600, filled: 0, clearing: false },
];

/** Как в макете: две цифры и курсор в третьей ячейке. С этого кадра цикл и стартует. */
const STATIC: CodeState = { filled: 2, clearing: false };
const STATIC_EVENT = 1;

const DIGIT_IN = { duration: 0.15, ease: "easeOut" } as const;
const DIGIT_OUT = { duration: 0.25, ease: "easeOut" } as const;

/** Часы цикла: идут, пока running; на паузе запоминают следующее событие. */
function useCodeTimeline(running: boolean) {
  const [state, setState] = useState<TimelineState>({ ...STATIC, round: 0 });
  const next = useRef(STATIC_EVENT + 1);

  useEffect(() => {
    if (!running) return;
    let timer: ReturnType<typeof setTimeout>;

    const schedule = () => {
      const i = next.current;
      const prev = EVENTS[(i - 1 + EVENTS.length) % EVENTS.length].at;
      const delay = (EVENTS[i].at - prev + LOOP_MS) % LOOP_MS;
      timer = setTimeout(() => {
        const { filled, clearing } = EVENTS[i];
        setState(({ round }) => ({ filled, clearing, round: filled === 0 ? round + 1 : round }));
        next.current = (i + 1) % EVENTS.length;
        schedule();
      }, delay);
    };

    schedule();
    return () => clearTimeout(timer);
  }, [running]);

  return state;
}

/** Обратный отсчёт 00:32, 00:31… по секунде, пока running. Новый круг — новый key, отсчёт сначала. */
function ResendTimer({ running }: { running: boolean }) {
  const [seconds, setSeconds] = useState(TIMER_SECONDS);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [running]);

  return (
    <span
      // На sm+ эта строка экрана обрезана карточкой
      className="absolute flex items-center bg-card-black font-app leading-none whitespace-nowrap text-sms-timer tabular-nums sm:hidden"
      style={{
        left: s(TIMER.left),
        top: s(TIMER.top),
        width: s(TIMER.width),
        height: s(TIMER.height),
        paddingLeft: s(TIMER.inset),
        fontSize: s(TIMER.size),
        letterSpacing: s(TIMER.tracking),
      }}
    >
      00:{String(seconds).padStart(2, "0")}
    </span>
  );
}

/**
 * Ввод SMS-кода поверх экрана карточки «Регистрация отделена от идентификации»:
 * цифры появляются по одной (fade + scale 0.8 → 1), ячейка с курсором светлее,
 * после ввода плавно темнеет; курсор мигает в следующей пустой ячейке.
 * Под полем идёт обратный отсчёт до нового кода (ResendTimer).
 * Остальной экран — статичная картинка без ячеек. Позицию и масштаб (--s)
 * задаёт className. Идёт, только пока виден; при prefers-reduced-motion
 * стоит кадр макета.
 */
export function SmsCodeAnimation({ code, className }: { code: string; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduceMotion = useReducedMotion();
  const running = inView && !reduceMotion;
  const live = useCodeTimeline(running);
  const { filled, clearing } = reduceMotion ? STATIC : live;
  const round = reduceMotion ? "static" : live.round;

  return (
    <div
      ref={ref}
      aria-hidden
      data-paused={running ? undefined : ""}
      className={`absolute flex select-none ${className}`}
      style={{ gap: s(CELL.gap) }}
    >
      {Array.from(code, (digit, i) => {
        const active = i === filled && !clearing;
        const shown = i < filled && !clearing;
        return (
          <span
            key={i}
            className={`relative flex shrink-0 items-center justify-center transition-colors duration-300 ease-out motion-reduce:transition-none ${
              active ? "bg-sms-cell-active" : "bg-sms-cell"
            }`}
            style={{ width: s(CELL.width), height: s(CELL.height), borderRadius: s(CELL.radius) }}
          >
            {/* Цифра есть всегда (прозрачная) — появление анимируется, раскладка не меняется */}
            <motion.span
              className="block font-app leading-none font-semibold text-sms-ink"
              style={{ fontSize: s(DIGIT_SIZE) }}
              initial={false}
              animate={{ opacity: shown ? 1 : 0, scale: i < filled ? 1 : 0.8 }}
              transition={shown ? DIGIT_IN : DIGIT_OUT}
            >
              {digit}
            </motion.span>
            {active && (
              <span
                // Новый курсор — новый цикл мигания: при вводе он горит, на паузе мигает
                key={filled}
                className="flow-caret-blink absolute top-1/2 left-1/2 block -translate-1/2 rounded-full bg-sms-ink"
                style={{ width: s(CARET.width), height: s(CARET.height) }}
              />
            )}
          </span>
        );
      })}
      <ResendTimer key={round} running={running} />
    </div>
  );
}
