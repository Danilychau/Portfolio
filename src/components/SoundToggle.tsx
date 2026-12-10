"use client";

import { useInteractionSound } from "@/components/SoundProvider";
import { soundToggleLabels } from "@/data/sound";

/**
 * Волны и крестик меняются кроссфейдом с лёгким scale 0.8 → 1 (250 мс, ease-out).
 * Морф путей не подходит: дуги волн и отрезки крестика — разные команды.
 * prefers-reduced-motion: переходов нет, иконка меняется сразу.
 */
const partClass =
  "origin-center [transform-box:fill-box] motion-safe:transition-[opacity,scale] motion-safe:duration-250 motion-safe:ease-out";
const shown = `${partClass} opacity-100 scale-100`;
const hidden = `${partClass} opacity-0 scale-80`;

/** Кнопка звуков интерфейса 32×32 (иконки Lucide volume-2 / volume-x). На мобильных скрыта. */
export function SoundToggle() {
  const { isSoundEnabled, toggleSound } = useInteractionSound();
  const label = isSoundEnabled ? soundToggleLabels.turnOff : soundToggleLabels.turnOn;

  return (
    <button
      type="button"
      data-sound="off"
      onClick={toggleSound}
      aria-pressed={isSoundEnabled}
      aria-label={label}
      title={label}
      className="sound-button flex size-8 shrink-0 cursor-pointer items-center justify-center text-foreground max-[760px]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      <svg
        aria-hidden="true"
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
        <g className={isSoundEnabled ? shown : hidden}>
          <path d="M16 9a5 5 0 0 1 0 6" />
          <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
        </g>
        <g className={isSoundEnabled ? hidden : shown}>
          <path d="m16.5 14.5 5-5" />
          <path d="m16.5 9.5 5 5" />
        </g>
      </svg>
    </button>
  );
}
