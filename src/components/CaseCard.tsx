import Image from "next/image";

import { RichText } from "@/components/RichText";
import type { CaseDate, CaseScreens, CaseStudy, ImageAsset, RichText as RichTextValue } from "@/data/types";
import { formatCaseDate, toDateTimeAttr } from "@/lib/format";

export interface CaseCardProps {
  /** Три экрана в ряд. */
  images: CaseScreens;
  logo?: ImageAsset;
  title: string;
  role: string;
  date: CaseDate;
  /** Строка с результатом. Нет — блок не выводится. */
  metric?: RichTextValue;
  /** Описание. Нет — блок не выводится. */
  description?: string;
  tags: readonly string[];
  /** Отступ от экранов до текста, px (в макете разный). По умолчанию 16. */
  screensGap?: 16 | 20;
}

const screensGapClass: Record<NonNullable<CaseCardProps["screensGap"]>, string> = {
  16: "gap-case-block",
  20: "gap-case-media-loose",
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
  };
}

/** Размер экрана в макете (CSS px). Файлы — оригиналы из Figma 1985×4096 (4K). */
const SCREEN_WIDTH = 175;
const SCREEN_HEIGHT = 362;

/**
 * Карточка кейса (Figma 7475:4399): три экрана 175×362 через 13px,
 * под ними логотип + название, метрика, описание и теги.
 * На узких экранах три картинки остаются в ряд и уменьшаются по aspect-ratio.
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
}: CaseCardProps) {
  const hasText = metric !== undefined || description !== undefined;

  return (
    <article className={`flex flex-col ${screensGapClass[screensGap]}`}>
      <div className="flex gap-case-screens">
        {images.map((image) => (
          <div key={image.base} className="relative aspect-case-screen min-w-0 flex-1">
            {/*
              Оригинал заливки из Figma в 4K (1985×4096) — браузер только уменьшает его.
              Мимо next/image, чтобы оптимизатор не пережимал файлы.
              WebP q95, PNG без потерь — fallback.
            */}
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
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-case-tags">
        <div className="flex flex-col gap-case-block">
          <div className="flex items-center gap-case-block">
            {logo && (
              <Image
                src={logo.src}
                alt={logo.alt}
                width={40}
                height={40}
                loading="lazy"
                className="size-case-logo shrink-0 rounded-icon"
              />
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
            <li key={tag} className="rounded-tag bg-surface px-tag-x py-tag-y text-caption whitespace-nowrap">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
