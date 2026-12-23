/**
 * Позиция скролла главной: куда вернуть человека, когда он пришёл из кейса.
 * Кнопку «назад» браузер восстановил бы и сам, а переход по ссылке — нет: Next прокручивает
 * новую страницу вверх, поэтому у ссылки на главную scroll={false}, и позицию ставит этот код.
 */

const STORAGE_KEY = "home-scroll";

let firstRun = true;

/**
 * Главную открыли загрузкой документа (новая вкладка, F5), а не переходом внутри сайта.
 * Тогда скролл восстанавливает браузер. Верно только для первого вызова на странице.
 */
export function isHomeDocumentLoad(): boolean {
  const first = firstRun;
  firstRun = false;
  const [entry] = performance.getEntriesByType("navigation");
  return first && entry !== undefined && new URL(entry.name).pathname === "/";
}

function readPosition(): number {
  try {
    return Number(sessionStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

/** Возвращает страницу туда, где человек её оставил. Вызывать до отрисовки. */
export function restoreHomeScroll(): void {
  window.scrollTo({ top: readPosition(), behavior: "instant" });
}

/**
 * Следит за позицией, пока главная открыта; остановка её сохраняет.
 * В момент остановки читать scrollY поздно: он может быть уже от новой страницы.
 */
export function trackHomeScroll(): () => void {
  let position = window.scrollY;
  const onScroll = () => {
    // «Вперёд» в истории: адрес и скролл уже от кейса, а главная ещё не скрыта.
    if (window.location.pathname === "/") position = window.scrollY;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    try {
      sessionStorage.setItem(STORAGE_KEY, String(position));
    } catch {
      // Хранилище недоступно — вернёмся к началу страницы.
    }
  };
}
