import { StatCaption } from "@/components/StatCaption";
import type { CaseMetric } from "@/data/types";

/**
 * Карточка-цифра: крупное число Medium Italic 52px с градиентной заливкой
 * (bg-clip-text) и подпись 14/20 через 8px под ним, поле слева 20px.
 * «~₽7 млн» в «О продукте» МТС (Figma 7525:4515) и «6» / «~80%»
 * в «Исследовании» (Figma 7525:4407). Отступ сверху, высота и фон —
 * в className, заливка числа — CSS-переменная градиента.
 * До sm высота по содержимому, поля сверху и снизу 24px.
 */
export function StatCard({
  metric,
  gradient,
  tone = "light",
  className = "",
  captionClassName = "",
}: {
  metric: CaseMetric;
  /** Имя CSS-переменной с градиентом числа, например "--gradient-metric-revenue". */
  gradient: `--${string}`;
  tone?: "light" | "dark";
  className?: string;
  /** Ширина подписи по макету, если она уже, чем поле карточки. */
  captionClassName?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-card pl-5 max-md:pr-5 max-sm:h-auto max-sm:py-6 ${tone === "dark" ? "text-on-dark" : ""} ${className}`}>
      {/*
        Курсив выступает за ширину строки справа, а bg-clip-text красит только
        бокс элемента — хвост «6» или «%» обрезался бы. Поле справа расширяет
        заливку, такой же отрицательный отступ оставляет вёрстку на месте.
      */}
      <p
        className="-mr-metric-overhang w-fit bg-clip-text pr-metric-overhang text-metric whitespace-nowrap text-transparent italic"
        style={{ backgroundImage: `var(${gradient})` }}
      >
        {metric.value}
      </p>
      {/* Подпись в 8.02px под строкой числа 46.98px — ровно 55px от его верха; справа поле 20px */}
      <StatCaption
        value={metric.caption}
        className={`mt-[8.02px] max-w-[calc(100%-20px)] text-card-body ${captionClassName}`}
      />
    </div>
  );
}
