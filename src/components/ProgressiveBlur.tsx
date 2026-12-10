"use client";

import { useEffect, useState, type RefObject } from "react";

/** Слои блюра от слабого к сильному; радиусы и маски — в globals.css (.progressive-blur). */
const LAYERS = [1, 2, 3, 4, 5, 6];

/**
 * Прогрессивный блюр у нижнего края окна: чем ближе к краю, тем сильнее размыт
 * контент. Виден с первого кадра; скрыт, только пока на экране элемент hideOver (футер).
 */
export function ProgressiveBlur({ hideOver }: { hideOver: RefObject<HTMLElement | null> }) {
  // false с первого рендера: блюр уже в серверном HTML, без анимации появления.
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const target = hideOver.current;
    if (!target) return;
    const observer = new IntersectionObserver((entries) => {
      setCovered(entries[entries.length - 1].isIntersecting);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [hideOver]);

  return (
    <div aria-hidden="true" data-visible={!covered} className="progressive-blur">
      {LAYERS.map((layer) => (
        <div key={layer} className="progressive-blur-layer" />
      ))}
      <div className="progressive-blur-tint" />
    </div>
  );
}
