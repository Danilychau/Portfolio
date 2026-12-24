"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import type { Profile } from "@/data/types";
import { FRAMES, type GlitchFrame, REST, runRoleCycle } from "@/lib/role-glitch";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * Должность в шапке: две надписи по кругу сменяют друг друга через глитч.
 * Раскадровка и тайминги — src/lib/role-glitch.ts, стили слоёв — .role-glitch в globals.css.
 */
export function RoleGlitch({ roles }: Pick<Profile, "roles">) {
  const ref = useRef<HTMLSpanElement>(null);
  const [scene, setScene] = useState(REST);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!ref.current || reducedMotion) return;
    const stop = runRoleCycle(ref.current, setScene);
    return () => {
      stop();
      // Next прячет главную, а не удаляет: при возврате цикл начинается с первой надписи.
      setScene(REST);
    };
  }, [reducedMotion]);

  const { index, frame } = scene;

  return (
    <span ref={ref} className="role-glitch">
      <span className="sr-only">{roles.join(", ")}</span>
      {/* Обе надписи лежат в одной ячейке, поэтому ширина всегда по длинной. */}
      {roles.map((role, position) => (
        <span key={role} aria-hidden="true" className={position === index && frame === null ? undefined : "invisible"}>
          {role}
        </span>
      ))}
      {frame !== null && <GlitchLayers frame={FRAMES[frame]} from={roles[index]} to={roles[1 - index]} />}
    </span>
  );
}

/** Один кадр перехода: полосы строки, в каждой — цветные копии текста, сам текст и эффекты внутри букв. */
function GlitchLayers({ frame, from, to }: { frame: GlitchFrame; from: string; to: string }) {
  const { move, split, strips, face, bolt, dots, flash } = frame;

  return (
    <span
      aria-hidden="true"
      className="role-glitch-frame"
      data-move={move}
      data-face={face}
      data-flash={flash || undefined}
      style={{ "--split": split } as CSSProperties}
    >
      {strips.map((strip) => {
        const text = strip.next ? to : from;
        return (
          <span
            key={strip.from}
            className="role-glitch-strip"
            style={{ "--x": strip.x, clipPath: `inset(${strip.from}% 0 ${100 - strip.to}%)` } as CSSProperties}
          >
            <span data-layer="yellow">{text}</span>
            <span data-layer="cyan">{text}</span>
            <span data-layer="pink">{text}</span>
            <span data-layer="ink">{text}</span>
            {dots && <span data-layer="dots">{text}</span>}
            {bolt && (
              <span data-layer="bolt" data-bolt={bolt}>
                {text}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
