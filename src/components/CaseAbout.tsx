import { Fragment, type CSSProperties } from "react";

import { AboutChartGrid } from "@/components/AboutChartGrid";
import { RichText } from "@/components/RichText";
import type {
  CaseAboutContent,
  CaseAboutShowcaseGrid,
  CaseMetric,
  CaseShowcase,
  MockupImage as MockupImageData,
} from "@/data/types";

/**
 * Блок «О продукте» (Figma 7499:3091): название и дата, таблица
 * «Роль / Команда / Срок / Платформа», описание и сетка карточек.
 * Шапка, таблица и описание общие для кейсов; сетка — по highlights.layout:
 * «showcase» у idpay, «chart» у МТС Музыки (Figma 7525:4514).
 */
export function CaseAbout({ content }: { content: CaseAboutContent }) {
  const { title, date, facts, description, highlights } = content;

  return (
    <div className="flex flex-col gap-about">
      <div className="flex flex-col gap-block-heading">
        <header className="flex flex-col gap-about-title">
          <h1 className="text-title">{title}</h1>
          <p className="text-body-medium text-muted">{date}</p>
        </header>

        {/* Подпись — колонка 120px, значение — через 8px (итого 128px). Между строками линии 0.5px. */}
        <dl className="flex flex-col gap-about-row text-body-medium">
          {facts.map(({ label, value }, index) => (
            <Fragment key={label}>
              {index > 0 && <div aria-hidden="true" className="h-hairline w-full bg-divider" />}
              <div className="flex items-center gap-about-value">
                <dt className="w-about-label shrink-0 text-muted">{label}</dt>
                <dd className="min-w-0">{value}</dd>
              </div>
            </Fragment>
          ))}
        </dl>
      </div>

      <p className="text-body-medium">{description}</p>

      {highlights.layout === "chart" ? <AboutChartGrid grid={highlights} /> : <ShowcaseGrid grid={highlights} />}
    </div>
  );
}

/** Сетка карточек idpay «Онбординг» (Figma 7499:3091). */
function ShowcaseGrid({ grid: highlights }: { grid: CaseAboutShowcaseGrid }) {
  return (
    // Две колонки по 271px через 8px (с sm колонка контента всегда 550px).
    // Ниже sm — одна колонка, карточки во всю ширину; мокапы прижаты к правому краю,
    // как в макете (экраны уходят за край карточки).
    <div className="flex flex-col gap-bento sm:flex-row">
      <div className="flex flex-col gap-bento sm:flex-1">
        <HeroCard card={highlights.hero} />
        <StepsCard {...highlights.steps} />
      </div>
      <div className="flex flex-col gap-bento sm:flex-1">
        {highlights.metrics.map((metric) => (
          <MetricCard key={metric.value} metric={metric} />
        ))}
        <FeatureCard card={highlights.feature} />
      </div>
    </div>
  );
}

/** «+12%», «500+» (Figma 7499:3118, 7499:3121). */
function MetricCard({ metric }: { metric: CaseMetric }) {
  return (
    <div className="h-bento-metric overflow-hidden rounded-card bg-card pt-[23px] pl-5">
      <p className="text-metric text-accent italic">{metric.value}</p>
      {/* Подпись в 78px от верха: 23 + 46.98 + 8.02 */}
      <p className="mt-[8.02px] w-[219.24px] max-w-[calc(100%-20px)] text-card-body whitespace-pre-line">
        <RichText value={metric.caption} />
      </p>
    </div>
  );
}

/** «9 → 3 / Экрана до входа в приложение» (Figma 7499:3160). */
function StepsCard({ from, to, caption }: CaseAboutShowcaseGrid["steps"]) {
  return (
    <div className="relative h-bento-short overflow-hidden rounded-card bg-card">
      {/* В макете строка отцентрована по точке 50% − 48.5px = 87px от левого края карточки 271px */}
      <p className="absolute top-[21px] left-[87px] -translate-x-1/2 text-center text-metric leading-metric-steps whitespace-nowrap text-accent italic">
        <span className="text-accent/45">{from}</span> → {to}
      </p>
      <p className="absolute top-[79px] left-5 text-card-body whitespace-pre-line">{caption}</p>
    </div>
  );
}

/** «Регистрация отделена от идентификации» с экраном SMS (Figma 7499:3124). */
function HeroCard({ card }: { card: CaseShowcase }) {
  return (
    <div className="relative isolate h-bento-tall-mobile overflow-hidden sm:h-bento-tall rounded-card bg-(image:--gradient-card-hero)">
      <CardGlow />
      <div className="relative box-content w-[217.56px] pt-[20.72px] pl-[20.72px]">
        <p className="text-card-title whitespace-pre-line text-on-dark">{card.title}</p>
        {/* Подзаголовок в 66.04px от верха: 20.72 + 40 + 5.32 */}
        <p className="mt-[5.32px] text-card-note whitespace-pre-line text-on-dark-muted">{card.text}</p>
      </div>
      {/*
        sm+: Figma «SMS crop» 271×405 во всю карточку (SVG, экран уже обрезан по ней).
        До 639px: свой кадр — телефон 232px по центру, в 122px от верха
        (картинка с наружной обводкой: на 1.333px шире с каждой стороны и выше).
      */}
      <MockupImage
        image={card.image}
        className="absolute top-[120.667px] left-1/2 -translate-x-1/2 sm:top-0 sm:left-0 sm:translate-x-0"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-card-hero" />
    </div>
  );
}

/** «Быстрая идентификация» с экраном выбора способа (Figma 7499:3163). */
function FeatureCard({ card }: { card: CaseShowcase }) {
  return (
    <div className="relative isolate h-bento-feature-mobile overflow-hidden rounded-card bg-card-dark sm:h-bento-feature">
      <CardGlow />
      {/*
        До 639px телефон стоит под текстом, поэтому текст по мобильному макету
        в одну строку (Inter 16/20, подзаголовок в 46px от верха); sm+ — как было.
      */}
      <div className="relative box-content w-[217.56px] pt-[20.72px] pl-[20.72px] sm:w-[113.52px] sm:pt-[21.12px] sm:pl-[21.12px]">
        <p className="text-card-title text-on-dark sm:text-card-title-sm">{card.title}</p>
        {/* Подзаголовок: до 639px в 46px от верха (20.72 + 20 + 5.28), sm+ в 64.68px (21.12 + 36.96 + 6.6) */}
        <p className="mt-[5.28px] text-card-note text-on-dark-muted sm:mt-[6.6px]">{card.text}</p>
      </div>
      {/*
        sm+: телефон в 150px слева и 36.5px сверху, обрезан правым и нижним краем карточки
        (картинка 122×179.333 с наружной обводкой, начинается в 149/35.5).
        До 639px: свой кадр — телефон 232px по центру. Зазор текст → телефон
        22.667px, как у карточки SMS (98.04 → 120.667): в макете здесь было 82px от верха
        (зазор на 4px меньше), телефон опущен на 4px, карточка выше на 4px.
      */}
      <MockupImage
        image={card.image}
        className="absolute top-[84.667px] left-1/2 -translate-x-1/2 sm:top-[35.5px] sm:right-0 sm:left-auto sm:translate-x-0"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-card-feature" />
    </div>
  );
}

/**
 * Экран-мокап из Figma. Десктопный вариант — в <img> (SVG или PNG @2x/@3x),
 * мобильный (до 639px) — отдельный кадр через <source media>. WebP идёт
 * первым источником, PNG — запасной. Размеры каждого варианта заданы
 * width/height, поэтому вёрстка не прыгает при загрузке.
 */
function MockupImage({ image, className }: { image: MockupImageData; className: string }) {
  const { mobile } = image;
  return (
    <picture>
      {mobile?.webpSrcSet && (
        <source
          media={MOBILE_MEDIA}
          type="image/webp"
          srcSet={mobile.webpSrcSet}
          width={mobile.width}
          height={mobile.height}
        />
      )}
      {mobile && (
        <source media={MOBILE_MEDIA} srcSet={mobile.srcSet ?? mobile.src} width={mobile.width} height={mobile.height} />
      )}
      {image.webpSrcSet && <source type="image/webp" srcSet={image.webpSrcSet} width={image.width} height={image.height} />}
      {/* Мимо next/image: точный экспорт из макета, без оптимизатора */}
      <img
        src={image.src}
        srcSet={image.srcSet}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        className={`max-w-none ${className}`}
      />
    </picture>
  );
}

/** Мобильный макет — до брейкпоинта sm (640px). */
const MOBILE_MEDIA = "(max-width: 639px)";

/**
 * Три размытых пятна на фоне тёмных карточек — SVG из Figma
 * (одинаковые у обеих карточек). Геометрия — из макета: рамка слоя,
 * трансформация и размер самого вектора; SVG шире вектора на величину
 * размытия (отрицательный inset).
 */
const GLOWS: ReadonlyArray<{
  src: string;
  frame: { left: number; top: number; width: number; height: number };
  transform: string;
  vector: { width: number; height: number };
  inset: string;
}> = [
  {
    src: "/images/cases/idpay-onboarding-about/glow-1.svg",
    frame: { left: 212.88, top: -238.34, width: 277.714, height: 643.708 },
    transform: "rotate(-22.93deg) scale(1, -0.93) skewX(-21.61deg)",
    vector: { width: 288.162, height: 531.561 },
    inset: "-37.7% -69.54%",
  },
  {
    src: "/images/cases/idpay-onboarding-about/glow-2.svg",
    frame: { left: -4.28, top: -518, width: 554.117, height: 768.234 },
    transform: "rotate(151.43deg) scale(1, 0.95) skewX(-19.09deg)",
    vector: { width: 533.366, height: 520.234 },
    inset: "-38.52% -37.57%",
  },
  {
    src: "/images/cases/idpay-onboarding-about/glow-3.svg",
    frame: { left: -16, top: -382.86, width: 662.263, height: 481.972 },
    transform: "rotate(54.3deg) scale(1, 0.94) skewX(-19.25deg)",
    vector: { width: 447.747, height: 418.1 },
    inset: "-42.79% -39.96%",
  },
];

function CardGlow() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {GLOWS.map(({ src, frame, transform, vector, inset }) => (
        <div key={src} className="absolute flex items-center justify-center" style={frame}>
          <div className="relative shrink-0" style={{ ...vector, transform } satisfies CSSProperties}>
            <div className="absolute" style={{ inset }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- декоративный SVG из макета */}
              <img src={src} alt="" className="block size-full max-w-none" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
