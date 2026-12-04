import type { RotatingText } from "@/data/types";

/** Строка, в которой по кругу меняется последнее слово. */
export function RotatingWords({ text, words }: RotatingText) {
  // Три прокрута по 4 строки, начальное слово и по одному соседу сверху и снизу.
  // Первым стоит последнее слово: это сосед над начальным.
  const list = Array.from({ length: 15 }, (_, index) => words[(index + 2) % words.length]);

  return (
    <p className="relative flex items-center whitespace-pre">
      <span>{`${text} `}</span>
      <span className="sr-only">{words.join(", ")}</span>
      {/*
        Окно 44px: слово 20px по центру, соседние скрыты маской и видны только при прокрутке.
        Отрицательные поля убирают лишние 24px из раскладки.
      */}
      <span
        aria-hidden="true"
        className="pointer-events-none -my-3 h-11 overflow-hidden mask-(--words-mask)"
      >
        <span className="flex -translate-y-2 flex-col items-start motion-safe:animate-words">
          {list.map((word, index) => (
            <span key={index}>{word}</span>
          ))}
        </span>
      </span>
    </p>
  );
}
