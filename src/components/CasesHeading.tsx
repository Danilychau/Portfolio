import type { SectionHeading } from "@/data/types";

/**
 * Плашка-заголовок «↓ Кейсы» (Figma 7475:4395): 81×40, auto layout,
 * gap 6, скругление 100. Не интерактивна — просто заголовок секции.
 * Заливки и эффектов в макете нет — только «стеклянная» обводка 1px
 * (SVG в --pill-stroke, рисуется псевдоэлементом).
 * Стрелка — SVG из макета, цвет берёт из currentColor через mask.
 */
export function CasesHeading({ heading }: { heading: SectionHeading }) {
  return (
    <h2 className="relative flex w-fit items-center gap-pill-gap rounded-pill px-pill-x py-pill-y text-label font-normal whitespace-nowrap text-foreground after:pointer-events-none after:absolute after:inset-0 after:bg-(image:--pill-stroke) after:bg-size-[100%_100%] after:content-['']">
      <span
        aria-hidden="true"
        className="arrow-nudge h-5 w-pill-arrow shrink-0 bg-current mask-(--icon-arrow-down) mask-size-[100%_100%] mask-no-repeat"
      />
      <span>{heading.label}</span>
    </h2>
  );
}
