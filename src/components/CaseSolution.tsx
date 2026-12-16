import { AmountInputAnimation } from "@/components/AmountInputAnimation";
import { BeforeAfter } from "@/components/BeforeAfter";
import { PhoneCarousel } from "@/components/PhoneCarousel";
import { RichText } from "@/components/RichText";
import { ScaledCard } from "@/components/ScaledCard";
import { ScreenImage } from "@/components/ScreenImage";
import { SectionTitle } from "@/components/SectionTitle";
import { SolutionShot } from "@/components/SolutionShot";
import type {
  CaseSolutionBlocksContent,
  CaseSolutionContent,
  CaseSolutionPaywallContent,
  CaseSolutionRedesignContent,
  CaseSolutionStepsContent,
  MockupImage,
  PhoneCardShot,
  PhoneScrollList,
  RichText as RichTextValue,
} from "@/data/types";

/** Блок «Решение»: этапы idpay, пейвол МТС Музыки, редизайн idpay. Пополнение или пункты МТС Музыки «Вместе с Premium» и Канта. */
export function CaseSolution({ content }: { content: CaseSolutionContent }) {
  switch (content.layout) {
    case "paywall":
      return <PaywallSolution content={content} />;
    case "redesign":
      return <RedesignSolution content={content} />;
    case "blocks":
      return <BlocksSolution content={content} />;
    default:
      return <StepsSolution content={content} />;
  }
}

/**
 * «Решение» idpay. Пополнение (Figma 7530:4801): заголовок Medium, через 24px —
 * две части через 40px. Внутри части всё тоже через 40px:
 * «1. Структура страницы» — текст, пара «До / Сейчас», абзац про шторку, вторая пара;
 * «2. СБП» — текст, онбординг, абзац про три шага, «Выбор банка», «Ввод суммы»
 * и карточка «Что дальше». Заголовок части и абзац — через 6px.
 */
function RedesignSolution({ content }: { content: CaseSolutionRedesignContent }) {
  const { title, structure, sbp } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-solution-shots">
        <PartText title={structure.title} text={structure.text} />
        <BeforeAfter pair={structure.comparison} />
        <p className="text-body">
          <RichText value={structure.sheet.text} />
        </p>
        <BeforeAfter pair={structure.sheet.comparison} />

        <PartText title={sbp.title} text={sbp.text} />
        <PhoneCard shot={sbp.onboarding} />
        <p className="text-body">
          <RichText value={sbp.stepsText} />
        </p>
        {sbp.steps.map((shot) => (
          <PhoneCard key={shot.image.src} shot={shot} />
        ))}
        <SuccessCard content={sbp.success} />
      </div>
    </div>
  );
}

/**
 * «Решение» МТС Музыки «Вместе с Premium» (Figma 7542:8313): «До / Сейчас»,
 * затем три пункта — текст и карточки 550×400 с телефоном. Всё через 40px.
 * Та же раскладка у Канта (Figma 7572:3550), но карточки — ScaledCard.
 */
function BlocksSolution({ content }: { content: CaseSolutionBlocksContent }) {
  const { title, comparison, comparisonVariant = "compact", blocks } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-solution-shots">
        <BeforeAfter pair={comparison} variant={comparisonVariant} />
        {blocks.map((block) => (
          <div key={block.title} className="flex flex-col gap-solution-shots">
            <div className="flex flex-col gap-solution-text">
              <h3 className="text-body-medium text-black">{block.title}</h3>
              <p className="text-body">{block.text}</p>
            </div>
            {"card" in block ? (
              <ScaledCard card={block.card} />
            ) : (
              block.shots.map((shot) => (
                <PhoneCard key={shot.image.src} shot={shot} height="h-solution-crop" />
              ))
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Заголовок части решения и абзац под ним через 6px. */
function PartText({ title, text }: { title: string; text: RichTextValue }) {
  return (
    <div className="flex flex-col gap-solution-text">
      <h3 className="text-body-medium">{title}</h3>
      <p className="text-body">
        <RichText value={text} />
      </p>
    </div>
  );
}

/**
 * Карточка 550×488 с телефоном 286.67px (Figma 7530:4833): по центру,
 * на shot.top от верха; что выходит за рамку — обрезано. Подпись, если есть, через 16px.
 */
function PhoneCard({
  shot,
  height = "h-solution-shot",
}: {
  shot: PhoneCardShot;
  height?: "h-solution-shot" | "h-solution-crop";
}) {
  return (
    <figure data-reveal className="flex flex-col gap-solution-caption">
      <div className={`relative ${height} overflow-hidden rounded-card bg-surface`}>
        <ScreenImage
          image={shot.image}
          sizes="574px"
          // Центр через поля, а не translate: сдвиг на долю пикселя мылит картинку.
          className="absolute inset-x-0 mx-auto w-sbp-phone"
          // Положение телефона в карточке — как в макете.
          style={{ top: shot.top }}
        />
        {shot.scrollList && <ScrollList list={shot.scrollList} top={shot.top} />}
        {shot.amountInput && <AmountInputAnimation input={shot.amountInput} top={shot.top} />}
        {shot.carousel && <PhoneCarousel cards={shot.carousel} top={shot.top} />}
      </div>
      {shot.caption && <figcaption className="text-center text-body text-muted">{shot.caption}</figcaption>}
    </figure>
  );
}

/**
 * Список, который сам прокручивается внутри телефона (.list-scroll в globals.css).
 * Внешний блок повторяет ширину и положение телефона; окно с белым фоном закрывает
 * список на картинке и идёт до нижнего края карточки. Верх — через margin:
 * его проценты считаются от ширины телефона, а не от высоты карточки.
 */
function ScrollList({ list, top }: { list: PhoneScrollList; top: number }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-sbp-phone max-w-full" style={{ top }}>
      <div
        className="list-scroll-window absolute inset-y-0 overflow-hidden bg-white"
        style={{ left: list.left, width: list.width, marginTop: list.top }}
      >
        <ScreenImage image={list.image} sizes="482px" className="list-scroll w-full" />
      </div>
    </div>
  );
}

/**
 * Карточка «Что дальше» 550×400 (Figma 7530:4846): текст 267px слева (20/32),
 * справа телефон, выступает вверх за рамку (−225px) и обрезан overflow-hidden.
 * До sm телефон справа от текста не помещается: низ телефона идёт над текстом,
 * по центру, срезанный верхней кромкой карточки (как у пейвола МТС Музыки).
 */
function SuccessCard({ content }: { content: CaseSolutionRedesignContent["sbp"]["success"] }) {
  const { title, text, image, caption } = content;

  return (
    <figure data-reveal className="flex flex-col gap-solution-caption">
      <div className="relative flex flex-col overflow-hidden rounded-card bg-surface sm:h-sbp-success">
        <div className="relative h-sbp-success-mobile sm:absolute sm:inset-0 sm:h-auto">
          <ScreenImage
            image={image}
            sizes="574px"
            className="absolute bottom-0 left-1/2 w-sbp-phone -translate-x-1/2 sm:top-sbp-success-top sm:bottom-auto sm:left-[calc(50%+var(--spacing-sbp-success-left))] sm:translate-x-0"
          />
        </div>
        <div className="relative flex flex-col gap-2 px-5 pt-6 pb-8 sm:w-sbp-success-text sm:box-content sm:pt-8 sm:pr-0 sm:pb-0">
          <h3 className="text-heading">{title}</h3>
          <p className="text-body">{text}</p>
        </div>
      </div>
      <figcaption className="text-center text-body text-muted">{caption}</figcaption>
    </figure>
  );
}

/**
 * Блок «Решение: три этапа» (Figma 7499:3243). Этапы через 56px;
 * в этапе: заголовок и подзаголовок (6px), затем карточки с экранами —
 * по 40px от текста и друг от друга. Дополнение этапа (абзац + экран
 * с подписью, Figma 7499:3275) — через 56px после экранов, внутри него 40px.
 */
function StepsSolution({ content }: { content: CaseSolutionStepsContent }) {
  const { title, steps } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle weight="semibold">{title}</SectionTitle>

      <div className="flex flex-col gap-solution">
        {steps.map((step) => (
          <div key={step.title} className="flex flex-col gap-solution-shots">
            <div className="flex flex-col gap-solution-text">
              <h3 className="text-body-medium">{step.title}</h3>
              <p className="text-body">{step.text}</p>
            </div>

            <div className="flex flex-col gap-solution">
              <div className="flex flex-col gap-solution-shots">
                {step.shots.map((shot) => (
                  <SolutionShot key={shot.src} shot={shot} />
                ))}
              </div>

              {step.note && (
                <div className="flex flex-col gap-solution-shots">
                  <p className="text-body">{step.note.text}</p>
                  <SolutionShot shot={step.note.shot} caption={step.note.caption} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * «Решение» МТС Музыки (Figma 7525:4439): заголовок Medium, через 24px —
 * подзаголовок и абзац (6px), через 24px две карточки через 40px.
 * Первая — экран пейвола 287px по центру, 32px сверху, высота 657
 * (с запасом при узкой колонке экран ужимается); под ней подпись через 16px.
 * Вторая — 246px: текст 267px слева (20/32), справа низ того же экрана,
 * экран выступает вверх за рамку и обрезан overflow-hidden.
 */
function PaywallSolution({ content }: { content: CaseSolutionPaywallContent }) {
  const { title, subtitle, text, screen, caption, detail } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-paywall">
        <div className="flex flex-col gap-solution-text">
          <h3 className="text-body-medium">{subtitle}</h3>
          <p className="text-body">
            <RichText value={text} />
          </p>
        </div>

        <div className="flex flex-col gap-solution-shots">
          <figure data-reveal className="flex flex-col gap-solution-caption">
            <div className="flex min-h-paywall-card justify-center overflow-hidden rounded-card bg-surface px-4 pt-paywall-card-top pb-8">
              <PaywallScreen screen={screen} className="h-auto w-paywall-screen max-w-full self-start" />
            </div>
            <figcaption className="text-center text-body text-muted">{caption}</figcaption>
          </figure>

          {/*
            До sm колонка уже 550px и экран справа от текста не помещается:
            кусок экрана идёт над текстом, по центру, и так же срезан верхней
            кромкой карточки. С sm — как в макете: слой обрезки на всю карточку,
            экран на 50% + 41px от левого края и −366px от верха.
            Экран по кругу выезжает из-за правого края карточки — та же анимация
            feature-slide, что в «Быстрой идентификации» idpay (CaseAbout).
            --slide-from — старт за краем: sm+ — 550 − 316 = 234px, +2px запаса,
            до sm — полкарточки (≤ 50vw) и полтелефона.
          */}
          <div data-reveal className="relative flex flex-col overflow-hidden rounded-card bg-surface sm:h-paywall-crop">
            <div aria-hidden="true" className="relative h-paywall-crop-mobile sm:absolute sm:inset-0 sm:h-auto">
              <PaywallScreen
                screen={screen}
                decorative
                className="feature-slide absolute bottom-0 left-1/2 h-auto w-paywall-screen -translate-x-1/2 sm:top-paywall-crop-top sm:bottom-auto sm:left-[calc(50%+var(--spacing-paywall-crop-left))] sm:translate-x-0 [--slide-from:calc(50vw+148px)] sm:[--slide-from:236px]"
              />
            </div>
            <div className="relative flex flex-col gap-2 px-5 pt-6 pb-8 sm:w-paywall-detail sm:box-content sm:pt-8 sm:pr-0 sm:pb-0">
              <h3 className="text-heading">{detail.title}</h3>
              <p className="text-body">{detail.text}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Экран пейвола: srcset с описателями ширины (574w … 1985w), sizes — двойная
 * ширина экрана, чтобы на ретине грузился @4x, при увеличении страницы — 4K.
 * Мимо next/image: точный экспорт из макета, без оптимизатора.
 */
function PaywallScreen({
  screen,
  className,
  decorative = false,
}: {
  screen: MockupImage;
  className: string;
  decorative?: boolean;
}) {
  return (
    <picture className="contents">
      {screen.webpSrcSet && <source type="image/webp" srcSet={screen.webpSrcSet} sizes="574px" />}
      <img
        src={screen.src}
        srcSet={screen.srcSet}
        sizes="574px"
        width={screen.width}
        height={screen.height}
        alt={decorative ? "" : screen.alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`block select-none ${className}`}
      />
    </picture>
  );
}
