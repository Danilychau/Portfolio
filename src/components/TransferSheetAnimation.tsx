"use client";

import { useInView } from "framer-motion";
import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import {
  BEZEL,
  DISPLAY_OPTICAL_SIZE,
  IN_VIEW_AMOUNT,
  MAX_FRAME_MS,
  PHONE_ASPECT,
  PHONE_W,
  PhoneFrame,
  SCREEN_H,
  SCREEN_RADIUS,
  SCREEN_W,
  StatusBar,
  u,
} from "@/components/OnboardingFlowAnimation";
import { transferSheet as data } from "@/data/transfer-sheet";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/* ───────────────────────── Таймлайн (секунды) — крутить здесь ───────────────────────── */

const T = {
  /** Сценарий: пауза → тап по чипу → тап по кнопке → шторка → финал. */
  duration: 5.0,
  /** Луп: финал кроссфейдом уходит в исходный экран, и цикл начинается заново. */
  loopTail: 0.3,
  // Шаг 1 — чип «+ 10 000 ₽»
  tapFrom: { x: 318, y: 640 }, // откуда появляется курсор, точки экрана 393×852
  tapAppear: 0.5,
  tapFade: 0.15,
  moveToChip: { start: 0.5, dur: 0.4 }, // ease-out
  chipPress: { start: 0.9, dur: 0.1, scale: 0.95 },
  pressSpring: { stiffness: 400, damping: 25 }, // возврат после нажатия
  cursorPress: 0.88, // курсор тоже чуть «вдавливается»
  ripple: { dur: 0.4, to: 1.9 },
  digits: { dur: 0.2, shift: 4 /* px */, blur: 1.5 /* px */ },
  amountStagger: 0.02, // слева направо, вслед за уезжающим ₽
  debitDelay: 0.05,
  // Шаг 2 — кнопка «Рассчитать сумму перевода»
  moveToButton: { start: 2.3, dur: 0.35 }, // ease-in-out
  buttonPress: { start: 2.65, dur: 0.1, scale: 0.97 },
  tapHide: { start: 2.85, dur: 0.2 },
  // Шаг 3 — шторка
  overlay: { start: 3.0, dur: 0.3 },
  sheet: { start: 3.0, stiffness: 300, damping: 30 },
  cascade: { start: 3.2, step: 0.06, dur: 0.25, shift: 8 },
  progress: { dur: 0.5 }, // стартует, когда плашка проявилась
  lockPop: { delay: 0.25, dur: 0.3, peak: 1.15 },
} as const;
const LOOP = T.duration + T.loopTail;
/** prefers-reduced-motion: финальный кадр — экран со шторкой, как в макете. */
const FINAL_T = T.duration;

/* ───────────────────────── Геометрия ───────────────────────── */

/*
 * Экран макета — 393×852 pt, рамка телефона — общая с онбордингом (экран 375×812).
 * Экран вписан по ширине: единица --s = --u × 375/393, всё внутри считается в
 * точках макета через s(). Текст рисуется в реальном размере, а не картинкой.
 */
const DESIGN_W = 393;
const s = (pt: number) => `calc(${pt} * var(--s))`;
const box = (
  left: number,
  top: number,
  width?: number,
  height?: number,
): CSSProperties => ({
  position: "absolute",
  left: s(left),
  top: s(top),
  // без ключей width/height, если не заданы: иначе undefined затрёт размер иконки при spread
  ...(width === undefined ? {} : { width: s(width) }),
  ...(height === undefined ? {} : { height: s(height) }),
});
const type = (size: number, lineHeight: number): CSSProperties => ({
  fontSize: s(size),
  lineHeight: s(lineHeight),
});

/** Центры элементов, по которым тапает курсор. */
const CHIP_LEFTS = [0, 86, 174];
const CHIP_WIDTHS = [78, 80, 86];
const CHIP = {
  x: 16 + CHIP_LEFTS[data.amount.tapChip] + CHIP_WIDTHS[data.amount.tapChip] / 2,
  y: 454 + 18,
};
const BUTTON = { x: 16 + 361 / 2, y: 743 + 26 };
/** Шторка стартует целиком под нижним краем экрана. */
const SHEET_TOP = 420;
const SHEET_TRAVEL = 852 - SHEET_TOP + 4;
const CASCADE = ["pill", "title", "text", "primary", "secondary"] as const;

/* ───────────────────────── Кривые ───────────────────────── */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const progress = (t: number, start: number, dur: number) =>
  clamp((t - start) / dur);

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const x = (k: number) => ((ax * k + bx) * k + cx) * k;
  const y = (k: number) => ((ay * k + by) * k + cy) * k;
  const dx = (k: number) => (3 * ax * k + 2 * bx) * k + cx;
  return (v: number) => {
    if (v <= 0) return 0;
    if (v >= 1) return 1;
    let k = v;
    for (let i = 0; i < 8; i++) {
      const d = x(k) - v;
      if (Math.abs(d) < 1e-6) break;
      k -= d / (dx(k) || 1e-6);
    }
    return y(clamp(k));
  };
}
const easeOut = bezier(0.22, 1, 0.36, 1);
const easeInOut = bezier(0.65, 0, 0.35, 1);

/** Пружина 0 → 1 (масса 1, без начальной скорости); t — секунды от старта. */
function spring(t: number, stiffness: number, damping: number) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(stiffness);
  const z = damping / (2 * w0);
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    return (
      1 -
      Math.exp(-z * w0 * t) *
        (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t))
    );
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}

type Press = { start: number; dur: number; scale: number };
/** Нажатие: сжатие ease-out за dur, затем возврат пружиной. */
function pressScale(t: number, p: Press) {
  if (t < p.start) return 1;
  if (t < p.start + p.dur)
    return lerp(1, p.scale, easeOut(progress(t, p.start, p.dur)));
  const k = spring(
    t - p.start - p.dur,
    T.pressSpring.stiffness,
    T.pressSpring.damping,
  );
  return lerp(p.scale, 1, k);
}

/* ───────────────────────── Цифры ───────────────────────── */

/*
 * Смена суммы как iOS numericText: символы раскладываются по слотам. Поле суммы
 * выровнено влево — слоты совпадают слева, «Сумма списания» — вправо (единицы с
 * единицами). Совпавший символ не трогается, изменившийся гаснет, новый проявляется
 * через blur с лёгким подъёмом. ₽ не прыгает (справа вообще стоит на месте).
 */
type Align = "left" | "right";
interface Slot {
  from: string;
  to: string;
  same: boolean;
  /** Номер в каскаде слева направо, только среди меняющихся */
  order: number;
}

function buildSlots(from: string, to: string, align: Align): Slot[] {
  const a = [...from];
  const b = [...to];
  const n = Math.max(a.length, b.length);
  const pad = (chars: string[]) => {
    const fill = Array<string>(n - chars.length).fill("");
    return align === "left" ? [...chars, ...fill] : [...fill, ...chars];
  };
  const pa = pad(a);
  const pb = pad(b);
  let order = 0;
  return pa.map((ch, i) => {
    const same = ch === pb[i];
    return { from: ch, to: pb[i], same, order: same ? 0 : order++ };
  });
}

const AMOUNT_SLOTS = buildSlots(data.amount.from, data.amount.to, "left");
const DEBIT_SLOTS = buildSlots(data.amount.from, data.amount.to, "right");

interface SlotEls {
  slot: HTMLSpanElement | null;
  from: HTMLSpanElement | null;
  to: HTMLSpanElement | null;
  /** Размытая копия to */
  blur: HTMLSpanElement | null;
  /** Ширины глифов в точках макета, меряются после загрузки шрифта */
  widths?: [number, number];
}

/* ───────────────────────── Кадр ───────────────────────── */

type ElKey =
  | "tap"
  | "ripple"
  | "chip"
  | "button"
  | "overlay"
  | "sheet"
  | "fill"
  | "lock"
  | "reset"
  | (typeof CASCADE)[number];

interface Els {
  el: Partial<Record<ElKey, HTMLElement | null>>;
  amount: SlotEls[];
  debit: SlotEls[];
}

/**
 * Новая цифра — две копии: размытая вспыхивает и гаснет, поверх проступает чёткая.
 * Радиус blur постоянный, меняется только opacity: если анимировать сам радиус, Safari
 * мылит текст даже при сотых долях пикселя, и цифры грязные до последнего кадра.
 * Подъём — целыми пикселями экрана: дробный сдвиг Safari округляет вверх, и новые цифры
 * до последнего кадра стоят на пиксель ниже соседних, а потом дёргаются на место.
 * Цифры сразу стоят на своих местах и не наезжают друг на друга; в поле суммы ₽ плавно
 * уезжает вправо за счёт отрицательного отступа последнего слота.
 */
function paintNumber(
  slots: readonly Slot[],
  els: SlotEls[],
  t: number,
  start: number,
  { align, stagger }: { align: Align; stagger: number },
) {
  const d = T.digits;
  const dpr = window.devicePixelRatio || 1;
  let growth = 0;
  slots.forEach((slot, i) => {
    const e = els[i];
    if (!e?.slot || !e.from || !e.to || !e.blur) return;
    if (e.widths) {
      e.slot.style.width = s(e.widths[1]);
      growth += e.widths[1] - e.widths[0];
    }
    if (slot.same) return;
    const k = progress(t, start + slot.order * stagger, d.dur);
    const moving = k > 0 && k < 1;
    const dy = moving ? Math.round(d.shift * (1 - easeOut(k)) * dpr) / dpr : 0;
    const shift = dy > 0 ? `translateY(${dy}px)` : "none";
    // старый символ гаснет сразу, до того как проступит новый
    e.from.style.opacity = String(1 - clamp(k * 5));
    // размытая копия уходит раньше, чем чёткая проступит целиком: иначе вокруг цифр серый ореол
    e.blur.style.opacity = String(0.8 * clamp(Math.min(k / 0.25, (0.65 - k) / 0.4)));
    e.blur.style.filter = moving ? `blur(${d.blur}px)` : "none";
    e.blur.style.transform = shift;
    e.to.style.opacity = String(easeInOut(clamp((k - 0.1) / 0.7)));
    e.to.style.transform = shift;
  });
  const last = els.at(-1)?.slot;
  if (align === "left" && last) {
    const p = easeOut(progress(t, start, d.dur + stagger * slots.length));
    last.style.marginRight = s(-growth * (1 - p));
  }
}

function paint({ el, amount, debit }: Els, t: number) {
  // Курсор: к чипу ease-out, затем к кнопке ease-in-out
  const toChip = easeOut(progress(t, T.moveToChip.start, T.moveToChip.dur));
  const toButton = easeInOut(
    progress(t, T.moveToButton.start, T.moveToButton.dur),
  );
  const x = lerp(lerp(T.tapFrom.x, CHIP.x, toChip), BUTTON.x, toButton);
  const y = lerp(lerp(T.tapFrom.y, CHIP.y, toChip), BUTTON.y, toButton);
  const shown =
    easeOut(progress(t, T.tapAppear, T.tapFade)) *
    (1 - easeOut(progress(t, T.tapHide.start, T.tapHide.dur)));
  const cursorScale =
    pressScale(t, { ...T.chipPress, scale: T.cursorPress }) +
    pressScale(t, { ...T.buttonPress, scale: T.cursorPress }) -
    1;
  if (el.tap) {
    el.tap.style.opacity = String(shown);
    el.tap.style.transform = `translate(${s(x - 22)}, ${s(y - 22)}) scale(${cursorScale})`;
  }

  // Круг тапа расходится и гаснет после отпускания
  const release1 = T.chipPress.start + T.chipPress.dur;
  const release2 = T.buttonPress.start + T.buttonPress.dur;
  const target = t >= release2 ? BUTTON : CHIP;
  const since = t >= release2 ? t - release2 : t >= release1 ? t - release1 : -1;
  if (el.ripple) {
    if (since >= 0 && since <= T.ripple.dur) {
      const p = easeOut(since / T.ripple.dur);
      el.ripple.style.opacity = String(1 - p);
      el.ripple.style.transform = `translate(${s(target.x - 22)}, ${s(target.y - 22)}) scale(${lerp(1, T.ripple.to, p)})`;
    } else {
      el.ripple.style.opacity = "0";
    }
  }

  // Чип: сжатие, фон темнее, возврат пружиной
  if (el.chip) {
    el.chip.style.transform = `scale(${pressScale(t, T.chipPress)})`;
    const dark =
      t < T.chipPress.start
        ? 0
        : t < release1
          ? easeOut(progress(t, T.chipPress.start, T.chipPress.dur))
          : 1 -
            spring(t - release1, T.pressSpring.stiffness, T.pressSpring.damping);
    el.chip.style.background = `color-mix(in srgb, var(--transfer-chip-pressed) ${clamp(dark) * 100}%, var(--flow-field))`;
  }
  paintNumber(AMOUNT_SLOTS, amount, t, release1, {
    align: "left",
    stagger: T.amountStagger,
  });
  paintNumber(DEBIT_SLOTS, debit, t, release1 + T.debitDelay, {
    align: "right",
    stagger: 0,
  });
  if (el.button)
    el.button.style.transform = `scale(${pressScale(t, T.buttonPress)})`;

  // Подложка и шторка
  if (el.overlay)
    el.overlay.style.opacity = String(
      easeOut(progress(t, T.overlay.start, T.overlay.dur)),
    );
  if (el.sheet) {
    const k = spring(t - T.sheet.start, T.sheet.stiffness, T.sheet.damping);
    el.sheet.style.visibility = t < T.sheet.start ? "hidden" : "visible";
    el.sheet.style.transform = `translateY(${s((1 - k) * SHEET_TRAVEL)})`;
  }
  CASCADE.forEach((key, i) => {
    const node = el[key];
    if (!node) return;
    const p = easeOut(
      progress(t, T.cascade.start + i * T.cascade.step, T.cascade.dur),
    );
    node.style.opacity = String(p);
    node.style.transform = `translateY(${s((1 - p) * T.cascade.shift)})`;
  });

  // Прогресс 0 → 30 % и pop замка — когда плашка проявилась
  const pillShown = T.cascade.start + T.cascade.dur;
  if (el.fill)
    el.fill.style.width = s(32 * easeOut(progress(t, pillShown, T.progress.dur)));
  if (el.lock) {
    const p = progress(t, pillShown + T.lockPop.delay, T.lockPop.dur);
    const pop =
      p <= 0 || p >= 1
        ? 1
        : p < 0.4
          ? lerp(1, T.lockPop.peak, easeOut(p / 0.4))
          : lerp(T.lockPop.peak, 1, easeInOut((p - 0.4) / 0.6));
    el.lock.style.transform = `scale(${pop})`;
  }

  // Луп: поверх проявляется исходный экран, под ним цикл начинается с нуля
  if (el.reset)
    el.reset.style.opacity = String(
      easeInOut(progress(t, T.duration, T.loopTail)),
    );
}

/* ───────────────────────── Компонент ───────────────────────── */

/**
 * Карточка «Этап 2. Продукт» кейса idpay: пользователь жмёт чип «+ 10 000 ₽» —
 * сумма меняется, жмёт «Рассчитать сумму перевода» — выезжает шторка
 * «Откройте переводы». Один непрерывный цикл по кругу (Figma 7335:8790 → 7335:8981).
 * Кадр считается функцией времени paint(t): стили пишутся прямо в DOM, без
 * ре-рендеров React. Анимация идёт, только пока телефон виден; при
 * prefers-reduced-motion показан финальный кадр со шторкой.
 * Заполняет родителя (absolute inset-0): размеры задаёт обёртка карточки.
 */
export function TransferSheetAnimation({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: IN_VIEW_AMOUNT });
  const reduceMotion = useReducedMotion();
  const running = inView && !reduceMotion;

  const els = useRef<Els | null>(null);
  const time = useRef(0);

  // Ширины глифов — в точках макета, после загрузки шрифта; затем первый кадр.
  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      const screen = screenRef.current;
      if (cancelled || !screen) return;
      const pt = screen.getBoundingClientRect().width / DESIGN_W;
      if (pt <= 0) return;
      // Элементы — по data-атрибутам (копия для лупа их не несёт, кроме самого reset)
      const el: Els["el"] = {};
      screen.querySelectorAll<HTMLElement>("[data-el]").forEach((node) => {
        el[node.dataset.el as ElKey] = node;
      });
      const slots = (group: "amount" | "debit"): SlotEls[] =>
        [...screen.querySelectorAll<HTMLSpanElement>(`[data-slot="${group}"]`)].map((slot) => ({
          slot,
          from: slot.querySelector<HTMLSpanElement>('[data-part="from"]'),
          to: slot.querySelector<HTMLSpanElement>('[data-part="to"]'),
          blur: slot.querySelector<HTMLSpanElement>('[data-part="blur"]'),
        }));
      const found: Els = { el, amount: slots("amount"), debit: slots("debit") };
      const measure = (slot: SlotEls) => {
        const w = (node: HTMLSpanElement | null) =>
          node && node.textContent ? node.getBoundingClientRect().width / pt : 0;
        slot.widths = [w(slot.from), w(slot.to)];
      };
      found.amount.forEach(measure);
      found.debit.forEach(measure);
      els.current = found;
      paint(found, reduceMotion ? FINAL_T : time.current);
    });
    return () => {
      cancelled = true;
    };
  }, [reduceMotion]);

  // Часы цикла: идут, только пока running.
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      time.current = (time.current + Math.min(now - last, MAX_FRAME_MS) / 1000) % LOOP;
      last = now;
      if (els.current) paint(els.current, time.current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={alt}
      data-paused={running ? undefined : ""}
      className="@container absolute inset-0 flex items-center select-none"
    >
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
          ref={screenRef}
          className="absolute overflow-hidden bg-flow-screen font-app text-flow-ink"
          style={
            {
              "--s": `calc(var(--u) * ${SCREEN_W} / ${DESIGN_W})`,
              left: u(BEZEL),
              top: u(BEZEL),
              width: u(SCREEN_W),
              height: u(SCREEN_H),
              borderRadius: u(SCREEN_RADIUS),
              fontOpticalSizing: "none",
              fontVariationSettings: DISPLAY_OPTICAL_SIZE,
            } as CSSProperties
          }
        >
          <Layer>
            <TransferScreen
              amount={
                <NumberSlots
                  slots={AMOUNT_SLOTS}
                  align="left"
                  group="amount"
                />
              }
              debit={
                <NumberSlots
                  slots={DEBIT_SLOTS}
                  align="right"
                  group="debit"
                />
              }
              live
            />
            {/* Курсор-тап и круг от тапа */}
            <span
              data-el="ripple"
              className="absolute top-0 left-0 rounded-full opacity-0"
              style={{
                width: s(44),
                height: s(44),
                background: "var(--transfer-ripple)",
              }}
            />
            <span
              data-el="tap"
              className="absolute top-0 left-0 rounded-full opacity-0"
              style={{
                width: s(44),
                height: s(44),
                background: "var(--transfer-tap)",
                boxShadow: "var(--transfer-tap-shadow)",
              }}
            />
          </Layer>

          <StatusBar />

          <Layer>
            <div
              data-el="overlay"
              className="absolute inset-0 opacity-0"
              style={{ background: "var(--transfer-overlay)" }}
            />
            <Sheet />
          </Layer>

          {/* Луп: исходный экран проявляется поверх финала */}
          <div data-el="reset" className="absolute inset-0 bg-flow-screen opacity-0">
            <Layer>
              <TransferScreen
                amount={<span className="whitespace-pre">{data.amount.from}</span>}
                debit={<span className="whitespace-pre">{data.amount.from}</span>}
              />
            </Layer>
            <StatusBar />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Слой в координатах макета 393×852 поверх экрана рамки. */
function Layer({ children }: { children: ReactNode }) {
  return <div className="absolute inset-0">{children}</div>;
}

/** SVG/PNG из макета в своём размере (точки макета). */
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
      style={{ width: s(width), height: s(height), ...style }}
    />
  );
}

function NumberSlots({
  slots,
  align,
  group,
}: {
  slots: readonly Slot[];
  align: Align;
  group: "amount" | "debit";
}) {
  const side = align === "left" ? { left: 0 } : { right: 0 };
  return (
    <>
      {slots.map((slot, i) => (
        <span key={i} data-slot={group} className="relative inline-block h-[1lh] align-top whitespace-pre">
          {/* До замера ширину слота задаёт старый символ; align-top — пустой слот не сдвигает строку */}
          <span className="invisible">{slot.from}</span>
          <span data-part="from" className="absolute top-0 whitespace-pre" style={side}>
            {slot.from}
          </span>
          {(["blur", "to"] as const).map((part) => (
            <span
              key={part}
              data-part={part}
              className="absolute top-0 whitespace-pre"
              style={{ ...side, opacity: 0 }}
            >
              {slot.to}
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

/** Экран «Перевод» (Figma 7335:8790) без статус-бара. */
function TransferScreen({
  amount,
  debit,
  live = false,
}: {
  amount: ReactNode;
  debit: ReactNode;
  /** Анимируемая копия: чип и кнопка помечены для paint(); копия для лупа — статичная */
  live?: boolean;
}) {
  const muted: CSSProperties = { color: "var(--transfer-muted)" };
  return (
    <>
      <Icon src={data.icons.back} width={44} height={44} style={box(12, 60)} />
      <p
        className="text-center font-semibold whitespace-nowrap text-black"
        style={{ ...box(0, 70, 394), ...type(17, 24) }}
      >
        {data.title}
      </p>

      {/* Откуда */}
      <p
        className="whitespace-nowrap"
        style={{ ...box(22, 124), ...type(13, 18), ...muted, letterSpacing: s(-0.08) }}
      >
        {data.from.label}
      </p>
      <div className="bg-flow-field" style={{ ...box(16, 150, 361, 76), borderRadius: s(28) }}>
        <div style={{ ...box(16, 18, 40, 40), borderRadius: s(14), backgroundImage: "var(--transfer-bank)" }}>
          <Icon src={data.icons.bank} width={18.182} height={18.191} style={box(10.91, 11.9)} />
        </div>
        <div style={box(72, 16)}>
          <p className="font-medium whitespace-nowrap" style={type(16, 24)}>
            {data.from.bank}
          </p>
          <div
            className="flex items-center whitespace-pre"
            style={{ ...type(14, 18), ...muted, gap: s(6), marginTop: s(2) }}
          >
            <span>{data.from.cardStart} </span>
            <span className="flex items-center" style={{ gap: s(2) }}>
              <span>{data.from.cardMiddle} </span>
              <Icon src={data.icons.dots2} width={11} height={4} />
            </span>
            <span className="flex items-center" style={{ gap: s(3) }}>
              <Icon src={data.icons.dots4} width={10} height={4} />
              <Icon src={data.icons.dots4} width={10} height={4} />
            </span>
            <span>{data.from.cardEnd} </span>
          </div>
        </div>
        <Icon src={data.icons.chevron} width={24} height={24} style={box(325, 26)} />
      </div>

      {/* Куда */}
      <p className="whitespace-nowrap" style={{ ...box(22, 250), ...type(14, 18), ...muted }}>
        {data.to.label}
      </p>
      <div className="bg-flow-field" style={{ ...box(16, 276, 361, 56), borderRadius: s(20) }}>
        <p className="whitespace-nowrap" style={{ ...box(16, 15), ...type(16, 24) }}>
          {data.to.phone}
        </p>
        <div className="bg-flow-screen" style={{ ...box(313, 8, 40, 40), borderRadius: s(16) }}>
          <Icon src={data.icons.addContact} width={16} height={16} style={box(13, 12)} />
        </div>
      </div>

      {/* Сумма перевода */}
      <p className="whitespace-nowrap" style={{ ...box(22, 356), ...type(14, 18), ...muted }}>
        {data.amount.label}
      </p>
      <div className="bg-flow-field" style={{ ...box(16, 382, 361, 56), borderRadius: s(20) }}>
        <p className="font-medium whitespace-pre" style={{ ...box(16, 16), ...type(16, 24) }}>
          {amount} {data.amount.currency}
        </p>
      </div>
      {data.amount.chips.map((chip, i) => (
        <div
          key={chip}
          data-el={live && i === data.amount.tapChip ? "chip" : undefined}
          className="bg-flow-field text-center whitespace-nowrap"
          style={{
            ...box(16 + CHIP_LEFTS[i], 454, CHIP_WIDTHS[i], 36),
            ...type(14, 18),
            padding: `${s(9)} ${s(10)}`,
            borderRadius: s(24),
          }}
        >
          {chip}
        </div>
      ))}
      <p className="whitespace-pre" style={{ ...box(22, 506), ...type(12, 16) }}>
        {data.amount.limit.prefix}
        <span className="font-medium">{data.amount.limit.min}</span>
        {data.amount.limit.middle}
        <span className="font-medium">{data.amount.limit.max}</span>
        {data.amount.limit.suffix}
      </p>
      {/* Иконка 18×18 по центру места 20×20 из макета (357, 504) */}
      <Icon src={data.icons.info} width={18} height={18} style={box(358, 505)} />

      {/* Итоги и кнопка: сверху «Сумма списания», под ней «Комиссия» */}
      <p className="whitespace-nowrap" style={{ ...box(22, 709), ...type(14, 18), ...muted }}>
        {data.fee.label}
      </p>
      <p
        className="absolute font-medium whitespace-nowrap"
        style={{ right: s(22), top: s(709), ...type(14, 18) }}
      >
        {data.fee.value}
      </p>
      <p className="whitespace-nowrap" style={{ ...box(22, 681), ...type(14, 18), ...muted }}>
        {data.debit.label}
      </p>
      <p
        className="absolute font-medium whitespace-pre"
        style={{ right: s(22), top: s(681), ...type(14, 18) }}
      >
        {debit} {data.amount.currency}
      </p>
      <div
        data-el={live ? "button" : undefined}
        className="flex items-center justify-center bg-flow-button font-medium whitespace-nowrap text-flow-button-text"
        style={{ ...box(16, 743, 361, 52), ...type(16, 24), borderRadius: s(16) }}
      >
        {data.button}
      </div>

      {/* Home Indicator */}
      <div
        className="rounded-full"
        style={{ ...box(130, 840, 134, 5), background: "var(--transfer-home)" }}
      />
    </>
  );
}

/** Шторка «Откройте переводы» (Figma 7335:9087) в итоговой позиции; выезжает transform. */
function Sheet() {
  return (
    <div
      data-el="sheet"
      className="invisible overflow-hidden bg-flow-screen"
      style={{ ...box(16, SHEET_TOP, 361, 416), borderRadius: s(48) }}
    >
      {/* Ручка видна с первого кадра */}
      <div
        style={{ ...box(163, 5, 36, 5), borderRadius: s(18), background: "var(--transfer-grabber)" }}
      />

      <div
        data-el="pill"
        className="overflow-hidden opacity-0"
        style={{ ...box(85, 48, 192, 48), borderRadius: s(71.51), background: "var(--transfer-pill)" }}
      >
        <div
          style={{ ...box(44.29, 22.14, 107.648, 3.425), borderRadius: s(114), background: "var(--transfer-track)" }}
        />
        <div data-el="fill" style={{ ...box(44.29, 22.14, 0, 3.425) }}>
          <div className="absolute inset-0" style={{ borderRadius: s(114), background: "var(--transfer-fill-glow)", filter: `blur(${s(2)})` }} />
          <div className="absolute inset-0" style={{ borderRadius: s(114), background: "var(--transfer-fill-shade)", filter: `blur(${s(3.5)})` }} />
          <div className="absolute inset-0" style={{ borderRadius: s(114), background: "var(--transfer-fill)" }} />
        </div>
        <div
          data-el="lock"
          className="flex items-center justify-center"
          style={box(154.87, 11.42, 21.245, 24.865)}
        >
          <div className="relative overflow-hidden" style={{ width: s(16.265), height: s(21.384), rotate: "15deg" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- иконка из макета */}
            <img src={data.icons.lock} alt="" draggable={false} className="absolute inset-0 size-full max-w-none object-cover" />
          </div>
        </div>
        <Icon src={data.icons.progressLabel} width={22.305} height={7.872} style={box(18.02, 19.93)} />
      </div>

      <p
        data-el="title"
        className="text-center font-semibold opacity-0"
        style={{ ...box(39, 128, 283), ...type(20, 28) }}
      >
        {data.sheet.title}
      </p>
      <p
        data-el="text"
        className="text-center opacity-0"
        style={{ ...box(39, 168, 283), ...type(16, 24), color: "var(--transfer-muted)" }}
      >
        {data.sheet.text}
      </p>
      <div
        data-el="primary"
        className="flex items-center justify-center bg-flow-button font-medium whitespace-nowrap text-flow-button-text opacity-0"
        style={{ ...box(16, 280, 329, 52), ...type(16, 24), borderRadius: s(16) }}
      >
        {data.sheet.primary}
      </div>
      <div
        data-el="secondary"
        className="flex items-center justify-center font-medium whitespace-nowrap opacity-0"
        style={{ ...box(16, 332, 329, 52), ...type(16, 24) }}
      >
        {data.sheet.secondary}
      </div>
    </div>
  );
}
