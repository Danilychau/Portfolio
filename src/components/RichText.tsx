import type { RichText as RichTextValue, RichTextSegment } from "@/data/types";

const weightClass: Record<NonNullable<RichTextSegment["weight"]>, string> = {
  medium: "font-medium",
  semibold: "font-semibold",
};

/**
 * Рендерит строку с выделениями. Выделения начертанием — <strong>.
 * underlineLinks — ссылки подчёркнуты всегда (блок «О себе»), иначе только при hover.
 */
export function RichText({ value, underlineLinks = false }: { value: RichTextValue; underlineLinks?: boolean }) {
  return value.map((part, index) => {
    if (typeof part === "string") return part;

    const color = [part.muted && "text-muted", part.italic && "italic"].filter(Boolean).join(" ") || undefined;

    if (part.href) {
      return (
        <a
          key={index}
          href={part.href}
          className={[
            color,
            part.weight && weightClass[part.weight],
            underlineLinks ? "link-underline" : "underline-offset-2 transition-colors hover:underline",
            "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {part.text}
        </a>
      );
    }

    if (part.weight) {
      return (
        <strong key={index} className={[weightClass[part.weight], color].filter(Boolean).join(" ")}>
          {part.text}
        </strong>
      );
    }

    return (
      <span key={index} className={color}>
        {part.text}
      </span>
    );
  });
}
