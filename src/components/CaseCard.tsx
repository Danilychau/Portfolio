import Image from "next/image";
import Link from "next/link";

import { AppLaunchAnimation } from "@/components/AppLaunchAnimation";
import { CursorLabel } from "@/components/CursorLabel";
import { OnboardingFlowAnimation } from "@/components/OnboardingFlowAnimation";
import { PhoneScroll } from "@/components/PhoneScroll";
import { PremiumScrollAnimation } from "@/components/PremiumScrollAnimation";
import { RichText } from "@/components/RichText";
import type { CaseDate, CaseLogo, CaseScreens, CaseStudy, RichText as RichTextValue } from "@/data/types";
import { formatCaseDate, toDateTimeAttr } from "@/lib/format";

export interface CaseCardProps {
  /** Три экрана в ряд. */
  images: CaseScreens;
  logo?: CaseLogo;
  title: string;
  role: string;
  date: CaseDate;
  /** Строка с результатом. Нет — блок не выводится. */
  metric?: RichTextValue;
  /** Описание. Нет — блок не выводится. */
  description?: string;
  tags: readonly string[];
  /** Отступ от экранов до текста, px (в макете разный). По умолчанию 16. */
  screensGap?: 16 | 20 | 32;
  /** Ссылка на страницу кейса. Есть — вся карточка кликабельна. */
  href?: string;
  /** Один из экранов — живая анимация вместо картинки (CaseStudy.liveScreen). */
  liveScreen?: CaseStudy["liveScreen"];
  /** Плашка у курсора при наведении на карточку. Нет — карточка без плашки. */
  cursorLabel?: string;
}

/** Какой по счёту экран заменяет живая анимация. */
const liveScreenIndex: Record<NonNullable<CaseStudy["liveScreen"]>, number> = {
  "onboarding-flow": 0,
  "app-launch": 0,
  "premium-scroll": 1,
  "phone-scroll": 0,
};

const screensGapClass: Record<NonNullable<CaseCardProps["screensGap"]>, string> = {
  16: "gap-case-block",
  20: "gap-case-media-loose",
  32: "gap-case-media-wide",
};

/** Данные кейса → пропсы карточки: «idpay. Онбординг и идентификация». */
export function toCaseCardProps(item: CaseStudy): CaseCardProps {
  return {
    images: item.screens,
    logo: item.logo,
    title: item.topic ? `${item.company}. ${item.topic}` : item.company,
    role: item.role,
    date: item.date,
    metric: item.result,
    description: item.description,
    tags: item.tags,
    screensGap: item.screensGap,
    liveScreen: item.liveScreen,
    cursorLabel: item.cursorLabel,
  };
}

/** Размер экрана в макете (CSS px). Файлы — оригиналы из Figma 1985×4096 (4K). */
const SCREEN_WIDTH = 175;
const SCREEN_HEIGHT = 362;

/**
 * Карточка кейса (Figma 7475:4399): три экрана 175×362 через 13px,
 * под ними логотип + название, метрика, описание и теги.
 * Уже md — только первые два экрана, поровну по ширине; третий скрыт через CSS.
 * Экраны резиновые: обёртка держит пропорцию 175:362, картинка вписана object-contain.
 */
export function CaseCard({
  images,
  logo,
  title,
  role,
  date,
  metric,
  description,
  tags,
  screensGap = 16,
  href,
  liveScreen,
  cursorLabel,
}: CaseCardProps) {
  const hasText = metric !== undefined || description !== undefined;

  const card = (
    <article className={`flex flex-col ${screensGapClass[screensGap]}`}>
      {/* Мобильный: два экрана поровну (grid 2 колонки, gap 8), третий скрыт. От md — три в ряд, как в макете. */}
      <div className="grid grid-cols-2 gap-2 md:flex md:gap-case-screens">
        {images.map((image, index) => {
          const live = liveScreen !== undefined && liveScreenIndex[liveScreen] === index ? liveScreen : undefined;
          return (
            <div
              key={image.base}
              className={`relative aspect-case-screen min-w-0 flex-1 ${index === 2 ? "hidden md:block" : ""}`}
            >
              {live === "onboarding-flow" ? (
                // Живой флоу регистрации: рамка и экран — вёрстка, в тех же 175:362.
                <OnboardingFlowAnimation alt={image.alt} />
              ) : live === "app-launch" ? (
                // Запуск idpay из главного экрана iOS: мокапы слоями, в тех же 175:362.
                <AppLaunchAnimation alt={image.alt} />
              ) : live === "premium-scroll" ? (
                // Прокрутка страницы МТС Premium внутри мокапа, в тех же 175:362.
                <PremiumScrollAnimation alt={image.alt} />
              ) : live === "phone-scroll" ? (
                // Листинг «Канта» прокручивается вместе со страницей, в тех же 175:362.
                <PhoneScroll alt={image.alt} />
              ) : (
                /*
                  Оригинал заливки из Figma в 4K (1985×4096) — браузер только уменьшает его.
                  Мимо next/image, чтобы оптимизатор не пережимал файлы.
                  WebP q95, PNG без потерь — fallback.
                */
                <picture>
                  <source type="image/webp" srcSet={`${image.base}.webp`} />
                  <img
                    src={`${image.base}.png`}
                    width={SCREEN_WIDTH}
                    height={SCREEN_HEIGHT}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    // В Figma заливка CROP: картинка вписана по ширине и отцентрована по высоте.
                    className="absolute inset-0 size-full object-contain"
                  />
                </picture>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-case-tags">
        <div className="flex flex-col gap-case-block">
          <div className="flex items-center gap-case-block">
            {logo && !logo.icon && (
              <Image
                src={logo.src}
                alt={logo.alt}
                width={40}
                height={40}
                loading="lazy"
                className="size-case-logo shrink-0 rounded-icon"
              />
            )}
            {logo?.icon && (
              // Логотип из слоёв макета: подложка (SVG, обводка наружу) + растровый значок @2x/@3x.
              <span role="img" aria-label={logo.alt} className="relative size-case-logo shrink-0">
                <Image
                  src={logo.src}
                  alt=""
                  width={40 + 2 * (logo.outset ?? 0)}
                  height={40 + 2 * (logo.outset ?? 0)}
                  loading="lazy"
                  className="absolute max-w-none"
                  style={{ left: -(logo.outset ?? 0), top: -(logo.outset ?? 0) }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element -- точные @2x/@3x из макета, без оптимизатора */}
                <img
                  src={`${logo.icon.base}@2x.png`}
                  srcSet={`${logo.icon.base}@2x.png 2x, ${logo.icon.base}@3x.png 3x`}
                  width={logo.icon.size}
                  height={logo.icon.size}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute"
                  style={{ left: logo.icon.x, top: logo.icon.y }}
                />
              </span>
            )}
            <div className="flex min-w-0 flex-col gap-case-title">
              <h3 className="text-body-medium">{title}</h3>
              <p className="text-caption text-muted">
                {role} · <time dateTime={date === "present" ? undefined : toDateTimeAttr(date)}>{formatCaseDate(date)}</time>
              </p>
            </div>
          </div>

          {hasText && (
            <div className="flex flex-col gap-case-text">
              {metric && (
                <p>
                  <RichText value={metric} />
                </p>
              )}
              {description && <p className="text-muted">{description}</p>}
            </div>
          )}
        </div>

        <ul className="flex flex-wrap gap-tag-gap">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-tag bg-surface px-tag-x py-tag-y text-caption whitespace-nowrap transition-colors duration-200 ease-out group-hover/case:bg-background group-focus-visible/case:bg-background"
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );

  if (!href) return cursorLabel ? <CursorLabel label={cursorLabel}>{card}</CursorLabel> : card;

  // Вся карточка — одна ссылка; внутри не должно быть других ссылок и кнопок.
  // Подложка на ховере и фокусе — ::before позади контента (isolate держит -z-1 внутри ссылки).
  // Рамка фокуса идёт по краю подложки.
  // Она часть ссылки, поэтому клик по ней тоже открывает кейс; на размеры карточки не влияет.
  return (
    <Link
      href={href}
      // Без prefetch Next заранее берёт только общий каркас кейсов, и переход ждал бы сеть.
      prefetch
      className="group/case relative isolate block cursor-pointer before:absolute before:-inset-x-case-backdrop-mobile before:-inset-y-case-backdrop before:-z-1 before:rounded-case-backdrop before:bg-case-backdrop before:opacity-0 before:transition-opacity before:duration-200 before:ease-out hover:before:opacity-100 focus-visible:outline-none focus-visible:before:opacity-100 focus-visible:before:outline-2 focus-visible:before:outline-foreground md:before:-inset-x-case-backdrop"
    >
      {card}
    </Link>
  );
}
