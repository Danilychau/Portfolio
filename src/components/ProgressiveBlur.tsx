"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

/** Слои блюра от слабого к сильному; радиусы и маски — в globals.css (.progressive-blur). */
const LAYERS = [1, 2, 3, 4, 5, 6];

function subscribeToScroll(onChange: () => void): () => void {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

const isScrolled = () => window.scrollY > 0;
const isScrolledOnServer = () => false;

/**
 * Прогрессивный блюр у нижнего края окна: чем ближе к краю, тем сильнее размыт
 * контент. Скрыт в самом верху страницы и пока на экране виден элемент hideOver (футер).
 */
export function ProgressiveBlur({ hideOver }: { hideOver: RefObject<HTMLElement | null> }) {
  const scrolled = useSyncExternalStore(subscribeToScroll, isScrolled, isScrolledOnServer);
  // true до первого ответа наблюдателя: если страница открылась внизу, блюр не мелькнёт.
  const [covered, setCovered] = useState(true);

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
    <div aria-hidden="true" data-visible={scrolled && !covered} className="progressive-blur">
      {LAYERS.map((layer) => (
        <div key={layer} className="progressive-blur-layer" />
      ))}
      <div className="progressive-blur-tint" />
    </div>
  );
}
