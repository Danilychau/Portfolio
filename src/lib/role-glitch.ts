/**
 * Смена должности в шапке через рваный глитч (src/components/RoleGlitch.tsx).
 * Здесь тайминги, раскадровка и часы. Цвета и сила смещения — токены --role-glitch-*
 * в globals.css.
 */

import { PRE_ANIM_CLASS } from "@/lib/home-intro";

/** Тайминги, мс. */
export const ROLE_GLITCH = {
  /** Сколько спокойно держится каждая надпись: первая, вторая. */
  hold: [4000, 2000],
  /** Весь переход. Делится поровну на кадры FRAMES: 800 / 10 = 80 мс, около 12 кадров/с. */
  transition: 800,
} as const;

/** Другое начертание на отдельных кадрах. */
export type GlitchFace = "black" | "italic" | "outline";

/** Горизонтальная полоса строки. */
export type GlitchStrip = {
  /** Верх и низ, % высоты строки. */
  from: number;
  to: number;
  /** Сдвиг в долях силы кадра (move), минус — влево. */
  x: number;
  /** В полосе уже новая надпись. */
  next?: boolean;
};

export type GlitchFrame = {
  /** Чем меряется сдвиг: jolt — вздрагивание всей строки, tear — разрыв на полосы. */
  move: "jolt" | "tear";
  /** Расслоение цвета в долях --role-glitch-split. */
  split: number;
  strips: readonly GlitchStrip[];
  face?: GlitchFace;
  /** Номер рисунка молнии внутри букв. */
  bolt?: 1 | 2 | 3;
  /** Полутоновые точки внутри букв. */
  dots?: boolean;
  /** Вспышка внутри букв. */
  flash?: boolean;
};

const whole = (x: number, next = false): GlitchStrip[] => [{ from: 0, to: 100, x, next }];

/**
 * Раскадровка одного перехода; обратный — такой же. В разрыве сдвиги от 1/3 до 1:
 * при --role-glitch-tear 12px это 4–12px. Крупные полосы кадра стоят на одном сдвиге, чтобы
 * надпись угадывалась, а тонкие выбиваются. Буквы занимают примерно 25–95% высоты строки.
 */
export const FRAMES: readonly GlitchFrame[] = [
  // 0–0,16 с: два вздрагивания
  { move: "jolt", split: 0.4, strips: whole(0.75) },
  { move: "jolt", split: 0.7, strips: whole(-1) },
  // 0,16–0,48 с: разрыв, новой надписи всё больше
  {
    move: "tear",
    split: 1,
    bolt: 1,
    strips: [
      { from: 0, to: 45, x: -0.35 },
      { from: 45, to: 55, x: 0.7, next: true },
      { from: 55, to: 72, x: -0.35 },
      { from: 72, to: 80, x: 0.45, next: true },
      { from: 80, to: 100, x: -0.4 },
    ],
  },
  {
    move: "tear",
    split: 1.3,
    face: "black",
    dots: true,
    bolt: 2,
    strips: [
      { from: 0, to: 35, x: 0.4 },
      { from: 35, to: 45, x: -1, next: true },
      { from: 45, to: 62, x: 0.4, next: true },
      { from: 62, to: 70, x: 1 },
      { from: 70, to: 78, x: -0.6 },
      { from: 78, to: 100, x: 0.35, next: true },
    ],
  },
  {
    move: "tear",
    split: 1.2,
    face: "outline",
    bolt: 3,
    strips: [
      { from: 0, to: 40, x: -0.4, next: true },
      { from: 40, to: 46, x: 0.8 },
      { from: 46, to: 60, x: -0.4, next: true },
      { from: 60, to: 66, x: 1, next: true },
      { from: 66, to: 74, x: -0.4, next: true },
      { from: 74, to: 82, x: 0.6 },
      { from: 82, to: 100, x: -0.35, next: true },
    ],
  },
  {
    move: "tear",
    split: 1,
    face: "italic",
    dots: true,
    bolt: 1,
    strips: [
      { from: 0, to: 50, x: 0.35, next: true },
      { from: 50, to: 57, x: -0.6 },
      { from: 57, to: 70, x: 0.35, next: true },
      { from: 70, to: 77, x: -0.45, next: true },
      { from: 77, to: 100, x: 0.35, next: true },
    ],
  },
  // 0,48–0,56 с: вспышка, дальше только новая надпись
  { move: "jolt", split: 0.5, flash: true, strips: whole(0, true) },
  // 0,56–0,8 с: два затухающих подёргивания
  { move: "jolt", split: 0.6, strips: whole(1, true) },
  { move: "jolt", split: 0, strips: whole(0, true) },
  { move: "jolt", split: 0.25, strips: whole(-0.5, true) },
];

/** Что сейчас на экране: надпись index и кадр перехода от неё к другой (null — покой). */
export type RoleScene = { index: 0 | 1; frame: number | null };

export const REST: RoleScene = { index: 0, frame: null };

function nextScene({ index, frame }: RoleScene): RoleScene {
  if (frame === null) return { index, frame: 0 };
  if (frame < FRAMES.length - 1) return { index, frame: frame + 1 };
  return { index: index === 0 ? 1 : 0, frame: null };
}

function sceneDuration({ index, frame }: RoleScene): number {
  return frame === null ? ROLE_GLITCH.hold[index] : ROLE_GLITCH.transition / FRAMES.length;
}

/** Ждёт, пока интро или сплэш главной начнёт показывать строку: до этого она скрыта. */
function whenLineShown(signal: AbortSignal, onShown: () => void): void {
  const html = document.documentElement;
  const isHidden = () =>
    html.classList.contains(PRE_ANIM_CLASS) || html.dataset.splash === "wait" || html.dataset.splash === "play";
  if (!isHidden()) return onShown();

  const observer = new MutationObserver(() => {
    if (isHidden()) return;
    observer.disconnect();
    onShown();
  });
  observer.observe(html, { attributes: true, attributeFilter: ["class", "data-splash"] });
  signal.addEventListener("abort", () => observer.disconnect());
}

/**
 * Часы цикла: начинают с покоя первой надписи и сообщают о каждой смене сцены.
 * В неактивной вкладке стоят сразу. Под курсором — тоже, но начатый переход сначала
 * доигрывается: иначе под курсором застыла бы разорванная строка. Остаток времени
 * после паузы сохраняется. Возвращает остановку.
 */
export function runRoleCycle(line: HTMLElement, onScene: (scene: RoleScene) => void): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  let scene = REST;
  let remaining = sceneDuration(scene);
  let startedAt = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let shown = false;
  let hovered = false;

  const sync = () => {
    const shouldRun = shown && !document.hidden && !(hovered && scene.frame === null);
    if (shouldRun === (timer !== null)) return;
    if (timer === null) {
      startedAt = performance.now();
      timer = setTimeout(tick, remaining);
    } else {
      clearTimeout(timer);
      timer = null;
      remaining = Math.max(0, remaining - (performance.now() - startedAt));
    }
  };

  const tick = () => {
    // Опоздание таймера вычитается из следующей сцены, чтобы переход не растягивался.
    const late = performance.now() - startedAt - remaining;
    timer = null;
    scene = nextScene(scene);
    remaining = Math.max(0, sceneDuration(scene) - late);
    onScene(scene);
    sync();
  };

  const setHovered = (value: boolean) => {
    hovered = value;
    sync();
  };
  // На тач-экране ховера нет: после тапа он залип бы.
  line.addEventListener("pointerenter", (event) => setHovered(event.pointerType !== "touch"), { signal });
  line.addEventListener("pointerleave", () => setHovered(false), { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  whenLineShown(signal, () => {
    shown = true;
    sync();
  });

  return () => {
    controller.abort();
    if (timer !== null) clearTimeout(timer);
  };
}
