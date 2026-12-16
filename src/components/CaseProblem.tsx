import { CaseContext } from "@/components/CaseContext";
import { ScreenCarousel } from "@/components/ScreenCarousel";
import { ScreenImage } from "@/components/ScreenImage";
import { SectionTitle } from "@/components/SectionTitle";
import { TextWithList } from "@/components/TextWithList";
import type {
  CaseProblemCarouselContent,
  CaseProblemContent,
  CaseProblemGridContent,
  CaseProblemScreensContent,
  CaseProblemStripContent,
} from "@/data/types";

/**
 * Блок «Проблема»: у idpay — карусель и воронка, у МТС Музыки — абзац и карусель,
 * у idpay. Пополнение — заголовок и абзац, как «Контекст»,
 * у МТС Музыки «Вместе с Premium» — список и сетка скриншотов,
 * у Канта — список и карусель.
 */
export function CaseProblem({ content }: { content: CaseProblemContent }) {
  switch (content.layout) {
    case "text":
      return <CaseContext content={content} />;
    case "strip":
      return <StripProblem content={content} />;
    case "grid":
      return <GridProblem content={content} />;
    case "screens":
      return <ScreensProblem content={content} />;
    default:
      return <CarouselProblem content={content} />;
  }
}

/**
 * МТС Музыка (Figma 7525:4687): абзац 14/20 Medium и через 40px карусель
 * из трёх экранов с подписью «До».
 */
function StripProblem({ content }: { content: CaseProblemStripContent }) {
  const { title, text, carousel } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-problem">
        <p className="text-body-medium">{text}</p>
        <ScreenCarousel {...carousel} />
      </div>
    </div>
  );
}

/**
 * МТС Музыка «Вместе с Premium» (Figma 7542:8239): абзац и список 14/20 Medium,
 * через 40px сетка скриншотов 3×2 и через 16px подпись «До» по центру колонки.
 * Карточка — 177.856px, светлая подложка с полем 4.8px. До sm (мобильного
 * макета нет) — две колонки во всю ширину.
 */
function GridProblem({ content }: { content: CaseProblemGridContent }) {
  const { title, text, items, shots, caption } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-problem">
        <TextWithList text={text} items={items} />

        <figure data-reveal className="flex flex-col gap-strip-gap">
          <div className="grid grid-cols-2 gap-x-problem-shot-x gap-y-problem-shot-y sm:grid-cols-[repeat(3,var(--spacing-research-shot-w))]">
            {shots.map((shot) => (
              <div key={shot.src} className="rounded-research-shot bg-card p-research-shot-pad">
                <ScreenImage
                  image={shot}
                  sizes="337px"
                  className="aspect-640/736 w-full rounded-research-shot-inner object-cover"
                />
              </div>
            ))}
          </div>
          <figcaption className="text-center text-body text-muted">{caption}</figcaption>
        </figure>
      </div>
    </div>
  );
}

/**
 * Кант (Figma 7572:3494): абзац со списком, через 40px карусель экранов
 * с подписью «До». Подложку и полосу прокрутки из макета не берём.
 */
function ScreensProblem({ content }: { content: CaseProblemScreensContent }) {
  const { title, text, items, carousel } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-problem">
        <TextWithList text={text} items={items} spaced />
        <ScreenCarousel {...carousel} />
      </div>
    </div>
  );
}

/**
 * idpay (Figma 7499:3281): тезис и абзац, карусель экранов,
 * таблица «Воронка потерь». Между частями 40px.
 */
function CarouselProblem({ content }: { content: CaseProblemCarouselContent }) {
  const { title, lead, text, carousel, funnel } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-problem">
        <div className="flex flex-col gap-problem-text">
          <p className="text-body-medium">{lead}</p>
          <p className="text-body">{text}</p>
        </div>

        <ScreenCarousel {...carousel} />

        {/* Трекинг до sm — и на потомках: у текстовых стилей (text-body и др.) он свой */}
        <div className="flex flex-col gap-funnel-title max-sm:**:tracking-funnel-mobile">
          <h3 className="text-body-medium">{funnel.title}</h3>
          <FunnelTable funnel={funnel} />
        </div>
      </div>
    </div>
  );
}

/**
 * Таблица воронки (Figma 7499:3304). Колонки с sm — 345 / 99 / остаток,
 * как в макете. Строки: 20px текста, 10px до линии 0.5px, 10.5px после неё.
 *
 * До sm (мобильного макета нет) — свои правила, только через max-sm:
 * table-fixed, «Причина» забирает остаток, числовые колонки узкие (72 / 80px,
 * из них 16px — зазор слева), числа справа и tabular-nums, заголовки
 * 13px («Доля от потерь» переносится в две строки), строки свободнее.
 */
function FunnelTable({ funnel }: { funnel: CaseProblemCarouselContent["funnel"] }) {
  const [reason, people, share] = funnel.columns;
  const row = "border-b-(length:--spacing-hairline) border-divider";
  const cell = "p-0 text-left align-top";
  // Мобильные правила: заголовки, числовые ячейки, строки
  const head = "pb-funnel-row text-body-medium max-sm:align-bottom max-sm:text-nav";
  const num = "whitespace-nowrap max-sm:pl-funnel-gap-mobile max-sm:text-right max-sm:tabular-nums";
  const body = "pt-funnel-row-after pb-funnel-row max-sm:py-funnel-row-mobile max-sm:leading-funnel-mobile";
  const total = "pt-funnel-row-after max-sm:pt-funnel-total-mobile max-sm:leading-funnel-mobile";

  return (
    <table className="w-full border-collapse max-sm:table-fixed">
      <thead>
        <tr className={row}>
          <th scope="col" className={`${cell} ${head} sm:w-funnel-reason`}>
            {reason}
          </th>
          <th
            scope="col"
            className={`${cell} ${head} max-sm:w-funnel-people-mobile max-sm:pl-funnel-gap-mobile max-sm:text-right sm:w-funnel-people sm:whitespace-nowrap`}
          >
            {people}
          </th>
          <th
            scope="col"
            className={`${cell} ${head} max-sm:w-funnel-share-mobile max-sm:pl-funnel-gap-mobile max-sm:text-right sm:whitespace-nowrap`}
          >
            {share}
          </th>
        </tr>
      </thead>
      <tbody className="text-body">
        {funnel.rows.map((item) => (
          <tr key={item.reason} className={row}>
            <th scope="row" className={`${cell} ${body} font-normal`}>
              {item.reason}
            </th>
            <td className={`${cell} ${body} ${num}`}>{item.people}</td>
            <td className={`${cell} ${body} ${num}`}>{item.share}</td>
          </tr>
        ))}
      </tbody>
      <tfoot className="text-body-medium">
        <tr>
          <th scope="row" className={`${cell} ${total} font-medium`}>
            {funnel.total.label}
          </th>
          <td className={`${cell} ${total} ${num}`}>{funnel.total.people}</td>
          <td className={total} />
        </tr>
      </tfoot>
    </table>
  );
}
