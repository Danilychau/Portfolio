import { Fragment, type ReactNode } from "react";

import { ProjectLink } from "@/components/ProjectLink";
import type { RichText as RichTextValue, RichTextSegment } from "@/data/types";

const weightClass: Record<NonNullable<RichTextSegment["weight"]>, string> = {
  medium: "font-medium",
  semibold: "font-semibold",
};

const linkClass =
  "link-underline rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** Атрибут слова для интро главной (HomeIntro): каждое такое слово проявляется из блюра. */
const wordAttr = { "data-word": "" } as const;

/**
 * Разбивает текст на слова-спаны [data-word], пробелы остаются текстом между ними:
 * спаны строчные и без transform, так что переносы строк не сдвигаются.
 */
function splitIntoWords(text: string): ReactNode[] {
  return text
    .split(/(\s+)/)
    .filter(Boolean)
    .map((chunk, index) =>
      /^\s+$/.test(chunk) ? (
        chunk
      ) : (
        <span key={index} {...wordAttr}>
          {chunk}
        </span>
      ),
    );
}

/**
 * Рендерит строку с выделениями. Выделения начертанием — <strong>.
 * Обычные ссылки подчёркнуты, названия проектов — нет (выделены цветом); подсказку
 * с адресом у названий даёт GooeyTooltip вокруг абзаца (Intro).
 * splitWords — обычный и приглушённый текст бьётся на слова [data-word], а ссылки
 * и выделения начертанием помечаются [data-word] целиком и проявляются одним куском.
 */
export function RichText({
  value,
  splitWords = false,
}: {
  value: RichTextValue;
  splitWords?: boolean;
}) {
  const unit = splitWords ? wordAttr : {};

  return value.map((part, index) => {
    if (typeof part === "string") return splitWords ? <Fragment key={index}>{splitIntoWords(part)}</Fragment> : part;

    if ("project" in part) {
      const { project } = part;
      if ("image" in project) return <ProjectLink key={index} text={project.text} image={project.image} />;
      return (
        <a
          key={index}
          data-tooltip-link=""
          href={project.href}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-sm [display:inline-block] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          {/* Двигается только само слово, область наведения стоит на месте */}
          <span data-word="" className="[display:inline-block]">
            <span className="link-word [display:inline-block]">{project.text}</span>
          </span>
        </a>
      );
    }

    const color = [part.muted && "text-muted", part.italic && "italic"].filter(Boolean).join(" ") || undefined;

    if (part.href) {
      return (
        <a
          key={index}
          href={part.href}
          {...unit}
          className={[color, part.weight && weightClass[part.weight], linkClass, "link-lift"].filter(Boolean).join(" ")}
        >
          {part.text}
        </a>
      );
    }

    if (part.weight) {
      return (
        <strong key={index} {...unit} className={[weightClass[part.weight], color].filter(Boolean).join(" ")}>
          {part.text}
        </strong>
      );
    }

    return (
      <span key={index} className={color}>
        {splitWords ? splitIntoWords(part.text) : part.text}
      </span>
    );
  });
}
