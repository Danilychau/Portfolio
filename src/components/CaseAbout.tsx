import { Fragment } from "react";

import { AboutChartGrid } from "@/components/AboutChartGrid";
import { AboutLogoGrid } from "@/components/AboutLogoGrid";
import { AboutPhoneGrid } from "@/components/AboutPhoneGrid";
import { AboutPhotoGrid } from "@/components/AboutPhotoGrid";
import { CardGlow } from "@/components/CardGlow";
import { SmsCodeAnimation } from "@/components/SmsCodeAnimation";
import { StatCaption } from "@/components/StatCaption";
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
 * «showcase» у idpay «Онбординг», «chart» у МТС Музыки (Figma 7525:4514),
 * «phone» у idpay «Пополнение» (Figma 7530:4717),
 * «logo» у МТС Музыки «Вместе с Premium» (Figma 7542:8204),
 * «photo» у Кант «Листинг» (Figma 7572:3477).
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

      {highlights.layout === "chart" ? (
        <AboutChartGrid grid={highlights} />
      ) : highlights.layout === "phone" ? (
        <AboutPhoneGrid grid={highlights} />
      ) : highlights.layout === "logo" ? (
        <AboutLogoGrid grid={highlights} />
      ) : highlights.layout === "photo" ? (
        <AboutPhotoGrid grid={highlights} />
      ) : (
        <ShowcaseGrid grid={highlights} />
      )}
    </div>
  );
}

/** Сетка карточек idpay «Онбординг» (Figma 7499:3091). */
function ShowcaseGrid({ grid: highlights }: { grid: CaseAboutShowcaseGrid }) {
  return (
    // Две колонки по 271px через 8px (с sm колонка контента всегда 550px).
    // Ниже sm — одна колонка, карточки во всю ширину; мокапы прижаты к правому краю,
    // как в макете (экраны уходят за край карточки).
    <div data-reveal className="flex flex-col gap-bento sm:flex-row">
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
    <div className="h-bento-metric overflow-hidden rounded-card bg-card px-5 pt-[23px] max-sm:h-auto max-sm:py-6">
      <p className="text-metric text-accent italic">{metric.value}</p>
      {/* Подпись в 78px от верха: 23 + 46.98 + 8.02 */}
      <StatCaption
        value={metric.caption}
        className="mt-[8.02px] w-[219.24px] max-w-full text-card-body whitespace-pre-line"
      />
    </div>
  );
}

/** «9 → 3 / Экрана до входа в приложение» (Figma 7499:3160). */
function StepsCard({ from, to, caption }: CaseAboutShowcaseGrid["steps"]) {
  return (
    <div className="relative h-bento-short overflow-hidden rounded-card bg-card max-sm:h-auto">
      {/* В макете строка отцентрована по точке 50% − 48.5px = 87px от левого края карточки 271px */}
      <p className="absolute top-[21px] left-[87px] max-sm:top-6 -translate-x-1/2 text-center text-metric leading-metric-steps whitespace-nowrap text-accent italic">
        <span className="text-accent/45">{from}</span> → {to}
      </p>
      <div className="absolute inset-x-5 top-[79px] max-sm:static max-sm:mx-5 max-sm:mt-[82px] max-sm:mb-6">
        <StatCaption value={caption} className="text-card-body whitespace-pre-line" />
      </div>
    </div>
  );
}

/** «Регистрация отделена от идентификации» с экраном SMS (Figma 7499:3124). */
function HeroCard({ card }: { card: CaseShowcase }) {
  return (
    <div className="relative isolate h-bento-tall-mobile overflow-hidden sm:h-bento-tall rounded-card">
      {/*
        Фон — отдельный слой во всю карточку. SVG блика без своих размеров: с background-size
        auto браузер вписывал его по высоте и повторял по ширине (шов на мобильном).
        cover от левого верхнего угла: на sm+ (271×405) совпадает с макетом 1:1,
        на мобильном блик остаётся у того же угла.
      */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] bg-(image:--gradient-card-hero) bg-cover bg-left-top bg-no-repeat"
      />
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
        Центр — через left, без translate: с transform Safari выносил телефон в отдельный слой,
        пока внутри идёт анимация, и убирал его после последней цифры — телефон прыгал на долю пикселя.
      */}
      <div className="absolute top-[120.667px] left-[calc(50%-117.333px)] sm:top-0 sm:left-0">
        <MockupImage image={card.image} className="block" />
        {/*
          Ячейки кода вырезаны из картинок и вводятся поверх (SmsCodeAnimation).
          Экран телефона 309.405px: sm+ — в масштабе 1, поле в (129.188, 319.52);
          мобильный кадр — телефон 232px (масштаб 0.74983) с обводкой 1.333px,
          поле в (1.333 + 85.809 × 0.74983, 1.333 + 190.593 × 0.74983).
        */}
        {card.code && (
          <SmsCodeAnimation
            code={card.code}
            className="top-[144.249px] left-[65.676px] [--s:0.74983] sm:top-[319.52px] sm:left-[129.188px] sm:[--s:1]"
          />
        )}
      </div>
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
        Тёмный телефон с адаптива — одна картинка на все ширины.
        sm+: та же картинка в масштабе 0.7493 (175.836×179.333) в (149, 35.5) — низ ровно
        по краю карточки, правую часть обрезает только карточка (overflow-hidden).
        До 639px: свой кадр — телефон 232px по центру. Зазор текст → телефон
        22.667px, как у карточки SMS (98.04 → 120.667): в макете здесь было 82px от верха
        (зазор на 4px меньше), телефон опущен на 4px, карточка выше на 4px.
      */}
      {/*
        Телефон по кругу выезжает из-за правого края карточки в позицию макета
        и уезжает обратно (@keyframes feature-slide). --slide-from — старт за краем:
        sm+ — левый край телефона за правым краем карточки (271 − 149 = 122px, +2px запаса),
        до 639px — на полкарточки (≤ 50vw) и полтелефона.
      */}
      <div className="feature-slide absolute top-[84.667px] left-1/2 -translate-x-1/2 [--slide-from:calc(50vw+120px)] sm:top-[35.5px] sm:left-[149px] sm:translate-x-0 sm:[--slide-from:124px]">
        <MockupImage image={card.image} className="block sm:h-[179.333px] sm:w-[175.836px]" />
      </div>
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
