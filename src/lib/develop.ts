/**
 * Проявление из блюра, «как фотография»: opacity и blur(7px) → 0, без transform.
 * Единственный источник эффекта: по словам им проявляется описание на главной
 * (src/lib/home-intro.ts), на сплэше — аватар и имя по буквам (src/lib/splash.ts).
 *
 * Запускать с fill: "backwards": после конца filter снимается, и текст снова рисуется чётко.
 */
export const DEVELOP: { keyframes: Keyframe[]; duration: number; easing: string } = {
  keyframes: [
    { opacity: 0, filter: "blur(7px)" },
    { opacity: 1, filter: "blur(0)" },
  ],
  duration: 750,
  easing: "cubic-bezier(0.23, 1, 0.32, 1)",
};
