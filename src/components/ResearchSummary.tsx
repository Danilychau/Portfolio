"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Варианты: поля блока и мазки маркера (цвет, маска или фон, выход за края строки).
 */
const variants = {
  accent: {
    block: "pt-summary-top pb-summary-bottom text-body-medium",
    marker: "-mt-marker-top -mr-marker-x -mb-marker-bottom -ml-marker-l pt-marker-top pr-marker-x pb-marker-bottom pl-marker-l [background:var(--research-marker)]",
  },
  violet: {
    block: "py-summary-violet-y text-body-medium",
    marker:
      "-mt-marker-violet-top -mr-marker-violet-r -mb-marker-violet-bottom -ml-marker-l bg-marker-violet pt-marker-violet-top pr-marker-violet-r pb-marker-violet-bottom pl-marker-l [mask:var(--research-marker-violet-mask)]",
  },
  kant: {
    block: "pt-1.5 pb-[5px] text-body",
    marker:
      "-mt-marker-kant-top -mr-marker-kant-r -mb-marker-kant-bottom -ml-marker-l bg-kant pt-marker-kant-top pr-marker-kant-r pb-marker-kant-bottom pl-marker-l [mask:var(--research-marker-kant-mask)] max-sm:-mb-marker-kant-bottom-wrap max-sm:pb-marker-kant-bottom-wrap max-sm:[mask:var(--research-marker-kant-mask-wrap)]",
  },
};

/** Какая доля блока должна быть в кадре для старта и насколько поднят нижний край зоны. */
const THRESHOLD = 0.45;
const ROOT_MARGIN = "0px 0px -8% 0px";

/**
 * Пока строки не измерены, разметка как в макете, переносы делает браузер: без JS это
 * финальный вид, с JS блок до гидратации скрыт (globals.css). Потом построчно:
 * idle — маркер и текст скрыты, ждём попадания в кадр; playing — анимация; done — финал.
 */
type RevealState = "idle" | "playing" | "done";

/** Строки, на которые браузер разбил текст: группируем слова по их вертикали. */
function measureLines(node: Text): string[] {
  const text = node.data;
  const range = document.createRange();
  const lines: string[][] = [];
  let lastTop = Number.NaN;
  let offset = 0;

  for (const word of text.split(" ")) {
    if (word) {
      range.setStart(node, offset);
      range.setEnd(node, offset + word.length);
      const top = range.getClientRects()[0]?.top ?? lastTop;
      if (!(Math.abs(top - lastTop) < 2)) lines.push([]);
      lines[lines.length - 1].push(word);
      lastTop = top;
    }
    offset += word.length + 1;
  }
  return lines.map((words) => words.join(" "));
}

/**
 * Итоговый вывод «Исследования»: белый текст на мазках маркера, по мазку на строку.
 * accent — idpay (Figma 7499:3069) и idpay. Пополнение (Figma 7530:4793): два мазка #765CFF.
 * violet — МТС Музыка (Figma 7525:4433): плоский и наклонный мазки #8F52D4.
 * kant — Кант (Figma 7572:3706): то же, #F95721, текст Regular.
 *
 * Мазок — отдельный слой под строкой, а не padding вокруг текста: Safari 26 отбрасывает
 * левые padding и отрицательный margin inline-элемента в начале строки, и маркер начинается
 * вплотную к буквам. inset-y 1.5px — от строки 20px до контентной области 17px,
 * от которой отсчитаны поля мазков.
 *
 * Мазки соседних строк перекрываются, поэтому они — отдельный слой с прозрачной копией
 * текста, а белый текст лежит поверх в той же ячейке грида (relative — выше слоя с маской).
 *
 * Появление (один раз, когда блок въехал в кадр): каждая строка маркера «прокрашивается»
 * слева направо, текст открывается тем же движением чуть позже, строки идут каскадом.
 * Клип анимируется на самом мазке, а не на строке вокруг него: Safari на каждом кадре
 * перерисовывает только бокс элемента с клипом, и всё, что выходит за строку (края мазка),
 * пропадало до конца анимации. Тайминги — в .summary-reveal (globals.css). Без JS и при
 * prefers-reduced-motion (стили там же) блок сразу в финальном виде.
 */
export function ResearchSummary({ text, variant = "accent" }: { text: string; variant?: keyof typeof variants }) {
  const { block, marker } = variants[variant];
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLParagraphElement>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const [state, setState] = useState<RevealState>("idle");

  // Разбиение на строки: при подключении (ResizeObserver срабатывает сразу, до отрисовки),
  // заново при каждом изменении ширины и после загрузки шрифтов.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const node = measureRef.current?.firstChild;
    if (!root || !(node instanceof Text)) return;

    let active = true;
    let width = -1;
    const measure = () => {
      const next = measureLines(node);
      setLines((prev) => (prev && prev.join("\n") === next.join("\n") ? prev : next));
    };
    const resize = new ResizeObserver(() => {
      if (root.offsetWidth === width) return;
      width = root.offsetWidth;
      measure();
    });
    resize.observe(root);
    void document.fonts.ready.then(() => {
      if (active) measure();
    });
    return () => {
      active = false;
      resize.disconnect();
    };
  }, [text]);

  // Старт один раз, когда шрифты загружены и блок заметно в кадре.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || lines === null || state !== "idle") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setState("playing");
      },
      { threshold: THRESHOLD, rootMargin: ROOT_MARGIN },
    );
    let active = true;
    void document.fonts.ready.then(() => {
      if (active) observer.observe(root);
    });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [lines, state]);

  const split = lines !== null;
  const lineStyle = (index: number) => ({ "--line": index }) as CSSProperties;

  return (
    <div
      ref={rootRef}
      data-state={state}
      className={`summary-reveal grid grid-cols-1 text-on-dark ${block}`}
      onAnimationEnd={(event) => {
        if (event.target instanceof HTMLElement && event.target.dataset.last !== undefined) setState("done");
      }}
    >
      {/* Невидимая копия с естественными переносами: по ней меряются строки, она же держит высоту. */}
      <p ref={measureRef} aria-hidden="true" className="invisible col-start-1 row-start-1">
        {text}
      </p>

      <p aria-hidden="true" className="col-start-1 row-start-1 text-transparent select-none">
        {split ? (
          lines.map((line, index) => (
            <span
              key={index}
              className="relative block w-fit whitespace-nowrap"
              style={lineStyle(index)}
            >
              <span className={`summary-marker-line absolute inset-x-0 inset-y-[1.5px] ${marker}`} />
              {line}
            </span>
          ))
        ) : (
          <span className={`box-decoration-clone ${marker}`}>{text}</span>
        )}
      </p>

      <p className="relative col-start-1 row-start-1">
        {split
          ? lines.map((line, index) => (
              <span
                key={index}
                className="summary-text-line block w-fit whitespace-nowrap"
                style={lineStyle(index)}
                data-last={index === lines.length - 1 ? "" : undefined}
              >
                {line}
              </span>
            ))
          : text}
      </p>
    </div>
  );
}
