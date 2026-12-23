import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Включён ли prefers-reduced-motion. Вместо одноимённого хука framer-motion: тот отдаёт true
 * уже при гидратации, и если от него зависит разметка, она расходится с серверной (React #418).
 * Здесь на сервере и при гидратации — false, настоящее значение приходит сразу после неё.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
