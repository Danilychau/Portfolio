import type { CSSProperties } from "react";

/**
 * Три размытых пятна на фоне тёмных карточек idpay — SVG из Figma
 * (одинаковые у карточек «Онбординга» и карточки «СБП» в «Пополнении»). Геометрия — из макета: рамка слоя,
 * трансформация и размер самого вектора; SVG шире вектора на величину
 * размытия (отрицательный inset).
 */
export interface Glow {
  src: string;
  frame: { left: number; top: number; width: number; height: number };
  transform: string;
  vector: { width: number; height: number };
  inset: string;
}

const DEFAULT_GLOWS: readonly Glow[] = [
  {
    src: "/images/cases/idpay-onboarding-about/glow-1.svg",
    frame: { left: 212.88, top: -238.34, width: 277.714, height: 643.708 },
    transform: "rotate(-22.93deg) scale(1, -0.93) skewX(-21.61deg)",
    vector: { width: 288.162, height: 531.561 },
    inset: "-37.7% -69.54%",
  },
  {
    src: "/images/cases/idpay-onboarding-about/glow-2.svg",
    frame: { left: -4.28, top: -518, width: 554.117, height: 768.234 },
    transform: "rotate(151.43deg) scale(1, 0.95) skewX(-19.09deg)",
    vector: { width: 533.366, height: 520.234 },
    inset: "-38.52% -37.57%",
  },
  {
    src: "/images/cases/idpay-onboarding-about/glow-3.svg",
    frame: { left: -16, top: -382.86, width: 662.263, height: 481.972 },
    transform: "rotate(54.3deg) scale(1, 0.94) skewX(-19.25deg)",
    vector: { width: 447.747, height: 418.1 },
    inset: "-42.79% -39.96%",
  },
];

export function CardGlow({ glows = DEFAULT_GLOWS }: { glows?: readonly Glow[] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {glows.map(({ src, frame, transform, vector, inset }) => (
        <div key={src} className="absolute flex items-center justify-center" style={frame}>
          <div className="relative shrink-0" style={{ ...vector, transform } satisfies CSSProperties}>
            <div className="absolute" style={{ inset }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- декоративный SVG из макета */}
              <img src={src} alt="" className="block size-full max-w-none" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
