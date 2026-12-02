import { RichText } from "@/components/RichText";
import { SectionTitle } from "@/components/SectionTitle";
import { StatCard } from "@/components/StatCard";
import type {
  CaseBenchmarkInsight,
  CaseInsight,
  CaseResearchBenchmarksContent,
  CaseResearchCardsContent,
  CaseResearchContent,
  CaseResearchStatsContent,
} from "@/data/types";

/**
 * Блок «Исследование»: idpay — карточки анализа, МТС Музыка — цифры,
 * idpay. Пополнение — бенчмарки со скриншотами.
 */
export function CaseResearch({ content }: { content: CaseResearchContent }) {
  switch (content.layout) {
    case "stats":
      return <StatsResearch content={content} />;
    case "benchmarks":
      return <BenchmarksResearch content={content} />;
    default:
      return <CardsResearch content={content} />;
  }
}

/**
 * «Исследование» idpay. Пополнение (Figma 7530:4763): заголовок Medium,
 * через 22px — «Бенчмарки», два инсайта со скриншотами и итоговый вывод
 * с маркером. Между частями 40px.
 */
function BenchmarksResearch({ content }: { content: CaseResearchBenchmarksContent }) {
  const { title, benchmarks, insights, summary } = content;

  return (
    <div className="flex flex-col gap-research-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-research">
        <div className="flex flex-col gap-research-text">
          <h3 className="text-body-medium">{benchmarks.title}</h3>
          <p className="text-body">
            <RichText value={benchmarks.text} />
          </p>
        </div>

        {insights.map((insight) => (
          <BenchmarkInsight key={insight.title} insight={insight} />
        ))}

        <Summary text={summary} />
      </div>
    </div>
  );
}

/**
 * Инсайт бенчмарка: заголовок и абзац через 16px, через 32px — скриншоты
 * 177.856×165.839 через 8px (три ровно заполняют колонку 550). На светлой
 * подложке с полем 4.8px и скруглением 28.8px, сам кадр скруглён на 24px.
 * Уже колонки ряд листается горизонтально, скроллбар скрыт.
 */
function BenchmarkInsight({ insight }: { insight: CaseBenchmarkInsight }) {
  return (
    <div className="flex flex-col gap-research-shots">
      <div className="flex flex-col gap-insight">
        <h3 className="text-body-medium">{insight.title}</h3>
        <p className="text-body">
          <RichText value={insight.text} />
        </p>
      </div>

      <div
        role="region"
        aria-label={insight.label}
        tabIndex={0}
        className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground [&::-webkit-scrollbar]:hidden"
      >
        <ul className="flex gap-research-shot-gap">
          {insight.shots.map((shot) => (
            <li
              key={shot.src}
              className="h-research-shot-h w-research-shot-w shrink-0 rounded-research-shot bg-card p-research-shot-pad"
            >
              <picture>
                {/* srcSet с описателями ширины (337w, 589w). Кадр ~168px, но sizes — 337px:
                    двойной запас по плотности, на ретине и при увеличении страницы
                    берётся полный кадр, мелкий текст на скриншотах остаётся чётким */}
                {shot.webpSrcSet && <source type="image/webp" srcSet={shot.webpSrcSet} sizes="337px" />}
                {/* Мимо next/image: точный кадр из макета, без оптимизатора */}
                <img
                  src={shot.src}
                  srcSet={shot.srcSet}
                  sizes="337px"
                  width={shot.width}
                  height={shot.height}
                  alt={shot.alt}
                  loading="lazy"
                  decoding="async"
                  className="block size-full rounded-research-shot-inner"
                />
              </picture>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * «Исследование» МТС Музыки (Figma 7525:4401): заголовок Medium, через 24px —
 * две карточки-цифры 271×143 через 8px, через 40px абзац об участниках,
 * через 24px два инсайта и через 40px итоговый вывод с фиолетовым маркером.
 */
function StatsResearch({ content }: { content: CaseResearchStatsContent }) {
  const { title, stats, lead, insights, summary } = content;
  const [light, dark] = stats;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-research">
        {/* Карточки по 271px через gap-bento 8px; до sm — друг под другом */}
        <div className="grid gap-bento sm:grid-cols-2">
          <StatCard
            metric={light}
            gradient="--gradient-research-stat-light"
            className="h-research-stat bg-surface pt-6"
          />
          <StatCard
            metric={dark}
            tone="dark"
            gradient="--gradient-research-stat-dark"
            className="h-research-stat pt-6 [background:var(--research-stat-dark-bg)]"
          />
        </div>

        <div className="flex flex-col gap-research-interviews">
          <p className="text-body-medium">{lead}</p>

          <div className="flex flex-col gap-research">
            <div className="flex flex-col gap-insights">
              {insights.map((insight) => (
                <Insight key={insight.title} insight={insight} />
              ))}
            </div>

            <Summary text={summary} variant="violet" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * «Исследование» idpay (Figma 7499:3008): заголовок Semibold, через 24px —
 * две карточки, пользовательские интервью, три инсайта и итоговый вывод
 * с маркерным выделением. Между крупными частями 40px.
 */
function CardsResearch({ content }: { content: CaseResearchCardsContent }) {
  const { title, analysis, conclusion, interviews, insights, summary } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle weight="semibold">{title}</SectionTitle>

      <div className="flex flex-col gap-research">
        {/* Карточки по 269px через 12px; до sm — друг под другом */}
        <div className="grid gap-research-cards sm:grid-cols-2">
          <div className="flex flex-col items-start gap-research-card rounded-card bg-card-subtle p-research-card">
            <div
              aria-hidden="true"
              className="flex h-research-badge-h w-research-badge-w items-center justify-center text-card-title [background:var(--research-badge)]"
            >
              {analysis.emoji}
            </div>
            <div className="flex flex-col gap-research-text">
              <h3 className="text-body-medium">{analysis.title}</h3>
              <p className="text-body">
                <RichText value={analysis.text} />
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-research-conclusion overflow-clip rounded-card p-research-card text-on-dark [background:var(--research-conclusion-bg)] sm:h-research-card-tall">
            <h3 className="text-body-medium">{conclusion.title}</h3>
            <div className="flex flex-col gap-research-apps">
              <p className="text-body">{conclusion.text}</p>
              <ul aria-hidden="true" className="flex">
                {conclusion.apps.map((Icon, index) => (
                  <li key={index} className="relative size-app-icon not-last:-mr-app-icon-overlap">
                    {/*
                      Слот 20×20, как узел в Figma; сам SVG 21.25×21.25 со сдвигом
                      -0.625px — обводка 1.25px OUTSIDE, так её отдаёт экспорт Figma.
                      Встроенный, а не <img>: так он не мылится на дробных координатах.
                    */}
                    <Icon className="absolute -top-app-icon-stroke -left-app-icon-stroke" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-research-interviews">
          <div className="flex flex-col gap-research-text">
            <h3 className="text-body-medium">{interviews.title}</h3>
            <p className="text-body">{interviews.text}</p>
          </div>

          <div className="flex flex-col gap-research">
            <div className="flex flex-col gap-insights">
              {insights.map((insight) => (
                <Insight key={insight.title} insight={insight} />
              ))}
            </div>

            <Summary text={summary} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Инсайт: заголовок, под ним колонка 16px с линией 2px по центру (x = 8)
 * и через 16px — цитата (если есть), наблюдение и вывод «→», между ними 12px.
 */
function Insight({ insight }: { insight: CaseInsight }) {
  return (
    <div className="flex flex-col gap-insight">
      <h3 className="text-body-medium">{insight.title}</h3>
      <div className="flex gap-insight">
        <div aria-hidden="true" className="flex w-insight-rule shrink-0 justify-center">
          <div className="w-0.5 bg-insight-rule" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-insight-text text-body">
          {insight.quote && <p>{insight.quote}</p>}
          <p>{insight.observation}</p>
          <p>{insight.conclusion}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Итоговый вывод: белый текст 14/20 Medium на мазках маркера.
 * Мазки — фон inline-текста с box-decoration-break: clone: на каждой строке
 * свои, по её длине, с выходом за края текста (поле + такой же отрицательный
 * отступ, чтобы сам текст остался на месте).
 * accent — idpay (Figma 7499:3069) и idpay. Пополнение (Figma 7530:4793):
 * два мазка #765CFF, 9px влево.
 * violet — МТС Музыка (Figma 7525:4433): плоский и наклонный мазки #8F52D4.
 */
function Summary({ text, variant = "accent" }: { text: string; variant?: "accent" | "violet" }) {
  if (variant === "violet") {
    // Мазки соседних строк перекрываются, а браузер рисует фон и текст построчно —
    // мазок второй строки лёг бы на низ букв первой. Поэтому мазки — отдельный слой
    // с прозрачной копией текста (переносится так же), а текст лежит поверх в той же
    // ячейке; relative — чтобы он был выше слоя с маской (маска создаёт контекст наложения).
    return (
      <div className="grid py-summary-violet-y text-body-medium text-on-dark">
        <p aria-hidden="true" className="col-start-1 row-start-1 text-transparent select-none">
          <span className="-ml-marker-violet-l -mr-marker-violet-r box-decoration-clone bg-marker-violet pt-marker-violet-top pr-marker-violet-r pb-marker-violet-bottom pl-marker-violet-l [mask:var(--research-marker-violet-mask)]">
            {text}
          </span>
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
