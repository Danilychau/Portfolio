/**
 * Волна роста для карточки «Показатель Delta CLV вырос».
 *
 * Путь строится от реальной ширины карточки, а не растягивается:
 * длина волны почти постоянна (~155–175px), поэтому на широких карточках
 * помещается больше периодов, а изгибы везде одинаково «круглые».
 *
 * Форма: волнистая часть + финальный подъём (до 120px по ширине).
 *   y(x) = база(x) − A(x) · sin(2πx / λ + φ)
 *   база — ровный небольшой подъём по волнам и S-образный рывок вверх в конце
 *          (загибается у правого края, как линия в Figma 7525:4518);
 *   A(x) — амплитуда растёт к концу («каждая волна выше») и гаснет в подъёме;
 *   φ    — волны кончаются впадиной, из неё начинается подъём (без «полки»).
 * Кривая — кубические безье через равноотстоящие узлы (шаг ≈ λ/4)
 * с касательными из производной: ручки зеркальные, изломов нет.
 */

/** Ширина карточки, на которой параметры минимальны и максимальны. */
const NARROW_CARD = 320;
const WIDE_CARD = 639;

/** Периодов в волнистой части: 1.25 на 320px → 2.75 на 639px, плавно. */
const PERIODS_NARROW = 1.25;
const PERIODS_WIDE = 2.75;
const PERIODS_MIN = 1;

/** Финальный подъём: до 30% ширины, но не длиннее 120px — одинаково крутой на любой ширине. */
const RISE_SHARE_MAX = 0.3;
const RISE_MAX = 120;
/** Амплитуда к длине волны; от первой волны к последней растёт в 2.5 раза (0.6 → 1.5). */
const AMPLITUDE_RATIO = 0.065;
const AMPLITUDE_START = 0.6;
const AMPLITUDE_END = 1.5;
/** Доля высоты, набранная по волнам; остальное — финальный подъём. */
const STEADY_RISE = 0.3;

/** Поля внутри карточки: 20px по бокам, 24px снизу (как в Figma 7525:4518). */
export const WAVE_INLINE_PADDING = 20;
export const WAVE_BOTTOM_OFFSET = 24;

/** Высота области волны: 64–80px от ширины; верх не заходит на текст (до 192px). */
const HEIGHT_MIN = 64;
const HEIGHT_MAX = 80;

/** Слои линии на узкой и широкой карточке. blur — радиус как в Figma (stdDeviation = blur / 2). */
const STROKES = {
  core: { narrow: 2.6, wide: 3.4 },
  soft: { width: 6, blurNarrow: 4, blurWide: 5, opacity: 0.45 },
  glow: { narrow: 12, wide: 16, blurNarrow: 20, blurWide: 26, opacity: 0.3 },
} as const;

export interface GrowthWave {
  /** Размер SVG = область контента, px (без масштабирования viewBox). */
  width: number;
  height: number;
  /** d-атрибут пути. */
  path: string;
  core: number;
  soft: { width: number; blur: number; opacity: number };
  glow: { width: number; blur: number; opacity: number };
  /** Число периодов волнистой части — для отладки и проверки. */
  periods: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const lerp = (from: number, to: number, k: number) => from + (to - from) * k;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Округление до 0.5px. */
const half = (value: number) => Math.round(value * 2) / 2;

/** Волна для карточки шириной cardWidth. */
export function buildGrowthWave(cardWidth: number): GrowthWave {
  const k = clamp((cardWidth - NARROW_CARD) / (WIDE_CARD - NARROW_CARD), 0, 1);
  const periods = Math.max(
    PERIODS_MIN,
    PERIODS_NARROW + ((cardWidth - NARROW_CARD) / (WIDE_CARD - NARROW_CARD)) * (PERIODS_WIDE - PERIODS_NARROW),
  );

  // Целая толщина (сейчас 3px на любой ширине): половина кратна 0.5px, концы встают ровно на поля 20px.
  const core = Math.round(lerp(STROKES.core.narrow, STROKES.core.wide, k));
  const width = Math.max(0, Math.round(cardWidth - 2 * WAVE_INLINE_PADDING));
  const height = Math.round(clamp(0.1 * cardWidth + 40, HEIGHT_MIN, HEIGHT_MAX));

  // Концы внутри контента на половину толщины ядра: скруглённый cap не выходит за поля.
  const inset = core / 2;
  const x0 = inset;
  const length = width - 2 * inset;
  const riseLength = Math.min(RISE_SHARE_MAX * length, RISE_MAX);
  const wavyLength = length - riseLength;
  const wavelength = wavyLength / periods;
  const amplitude = AMPLITUDE_RATIO * wavelength;
  // Фаза: волнистая часть кончается впадиной (sin = −1 → ниже базы).
  // Меняется с шириной плавно, форма при ресайзе не дёргается.
  const phase = -Math.PI / 2 - 2 * Math.PI * periods;

  // «Сырая» кривая в px (y вниз); ниже вписывается по вертикали в область.
  const raw = (x: number) => {
    const u = x - x0;
    const tw = clamp(u / wavyLength, 0, 1);
    const steady = STEADY_RISE * tw;
    const rise = (1 - STEADY_RISE) * smoothstep(wavyLength - 0.1 * wavelength, length, u);
    const fade = 1 - smoothstep(wavyLength - 0.25 * wavelength, wavyLength + 0.25 * wavelength, u);
    const a = amplitude * lerp(AMPLITUDE_START, AMPLITUDE_END, tw) * fade;
    return -(steady + rise) * height - a * Math.sin((2 * Math.PI * u) / wavelength + phase);
  };

  // Равноотстоящие узлы с шагом около λ/4 — точность синуса < 0.1px, узлов минимум.
  const segments = Math.max(4, Math.ceil(length / (wavelength / 4)));
  const step = length / segments;
  const xs = Array.from({ length: segments + 1 }, (_, i) => x0 + i * step);

  // Вписываем по вертикали в [inset, height − inset] по плотной выборке (экстремумы между узлами тоже).
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i <= segments * 8; i++) {
    const y = raw(x0 + (length * i) / (segments * 8));
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const top = inset;
  const bottom = height - inset;
  const scale = (bottom - top) / (maxY - minY || 1);
  const y = (x: number) => top + (raw(x) - minY) * scale;
  const slope = (x: number) => (y(x + 0.01) - y(x - 0.01)) / 0.02;

  // Касательная в узле одна на обе стороны и одной длины (step / 3) — ручки зеркальные.
  const nodes = xs.map((x) => ({ x: half(x), y: half(y(x)), dx: half(step / 3), dy: half((slope(x) * step) / 3) }));
  let path = `M${nodes[0].x} ${nodes[0].y}`;
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1];
    const b = nodes[i];
    path += `C${a.x + a.dx} ${a.y + a.dy} ${b.x - b.dx} ${b.y - b.dy} ${b.x} ${b.y}`;
  }

  return {
    width,
    height,
    path,
    core,
    soft: {
      width: STROKES.soft.width,
      blur: lerp(STROKES.soft.blurNarrow, STROKES.soft.blurWide, k),
      opacity: STROKES.soft.opacity,
    },
    glow: {
      width: half(lerp(STROKES.glow.narrow, STROKES.glow.wide, k)),
      blur: lerp(STROKES.glow.blurNarrow, STROKES.glow.blurWide, k),
      opacity: STROKES.glow.opacity,
    },
    periods,
  };
}
