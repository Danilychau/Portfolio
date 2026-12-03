/**
 * Варианты со слоем мазков: текст, поля блока и сами мазки
 * (цвет, маска и выход за края строки).
 */
const layered = {
  violet: {
    block: "py-summary-violet-y text-body-medium",
    marker:
      "-ml-marker-violet-l -mr-marker-violet-r bg-marker-violet pt-marker-violet-top pr-marker-violet-r pb-marker-violet-bottom pl-marker-violet-l [mask:var(--research-marker-violet-mask)]",
  },
  kant: {
    block: "pt-1.5 pb-[5px] text-body",
    marker:
      "-ml-marker-kant-l -mr-marker-kant-r bg-kant pt-marker-kant-top pr-marker-kant-r pb-marker-kant-bottom pl-marker-kant-l [mask:var(--research-marker-kant-mask)] max-sm:pb-marker-kant-bottom-wrap max-sm:[mask:var(--research-marker-kant-mask-wrap)]",
  },
};

/**
 * Итоговый вывод «Исследования»: белый текст 14/20 на мазках маркера.
 * Мазки — фон inline-текста с box-decoration-break: clone: на каждой строке
 * свои, по её длине, с выходом за края текста (поле + такой же отрицательный
 * отступ, чтобы сам текст остался на месте).
 * accent — idpay (Figma 7499:3069) и idpay. Пополнение (Figma 7530:4793):
 * два мазка #765CFF, 9px влево.
 * violet — МТС Музыка (Figma 7525:4433): плоский и наклонный мазки #8F52D4.
 * kant — Кант (Figma 7572:3706): то же, #F95721, текст Regular.
 */
export function ResearchSummary({
  text,
  variant = "accent",
}: {
  text: string;
  variant?: "accent" | keyof typeof layered;
}) {
  if (variant !== "accent") {
    const { block, marker } = layered[variant];

    // Мазки соседних строк перекрываются, а браузер рисует фон и текст построчно —
    // мазок второй строки лёг бы на низ букв первой. Поэтому мазки — отдельный слой
    // с прозрачной копией текста (переносится так же), а текст лежит поверх в той же
    // ячейке; relative — чтобы он был выше слоя с маской (маска создаёт контекст наложения).
    return (
      <div className={`grid text-on-dark ${block}`}>
        <p aria-hidden="true" className="col-start-1 row-start-1 text-transparent select-none">
          <span className={`box-decoration-clone ${marker}`}>{text}</span>
        </p>
        <p className="relative col-start-1 row-start-1">{text}</p>
      </div>
    );
  }

  return (
    <p className="pt-summary-top pb-summary-bottom text-body-medium text-on-dark">
      <span className="-mx-marker-x box-decoration-clone px-marker-x pt-marker-top pb-marker-bottom [background:var(--research-marker)]">
        {text}
      </span>
    </p>
  );
}
