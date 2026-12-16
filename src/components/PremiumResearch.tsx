import { CardGlow, type Glow } from "@/components/CardGlow";
import { GradientText } from "@/components/GradientText";
import { SectionTitle } from "@/components/SectionTitle";
import { StatCaption } from "@/components/StatCaption";
import type { CaseResearchRespondentsContent } from "@/data/types";

const ASSETS = "/images/cases/mts-music-premium-research";

/** Размытые пятна тёмной карточки (Figma 7542:8290–8292). */
const GLOWS: readonly Glow[] = [
  {
    src: `${ASSETS}/glow-1.svg`,
    frame: { left: 166.57, top: -223.34, width: 131.734, height: 305.343 },
    transform: "rotate(-22.93deg) scale(1, -0.93) skewX(-21.61deg)",
    vector: { width: 136.69, height: 252.146 },
    inset: "-37.7% -69.54%",
  },
  {
    src: `${ASSETS}/glow-2.svg`,
    frame: { left: 63.56, top: -356, width: 262.846, height: 364.412 },
    transform: "rotate(151.43deg) scale(1, 0.95) skewX(-19.09deg)",
    vector: { width: 253.003, height: 246.773 },
    inset: "-38.52% -37.57%",
  },
  {
    src: `${ASSETS}/glow-3.svg`,
    frame: { left: 58, top: -291.9, width: 314.145, height: 228.624 },
    transform: "rotate(54.3deg) scale(1, 0.94) skewX(-19.25deg)",
    vector: { width: 212.389, height: 198.326 },
    inset: "-42.79% -39.96%",
  },
];

/**
 * «Исследование» МТС Музыки «Вместе с Premium» (Figma 7542:8278): абзац Medium,
 * через 40px карточки 271×150 через 8px (до sm — друг под другом), через 40px
 * инсайты: 39px между ними, 16px между заголовком и текстом.
 */
export function PremiumResearch({ content }: { content: CaseResearchRespondentsContent }) {
  const { title, text, formats, respondents, insights } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-research">
        <p className="text-body-medium">{text}</p>

        <div data-reveal className="grid gap-bento sm:grid-cols-2">
          <FormatsCard {...formats} />
          <RespondentsCard {...respondents} />
        </div>

        <div className="flex flex-col gap-premium-insights">
          {insights.map((insight) => (
            <div key={insight.title} className="flex flex-col gap-insight">
              <h3 className="text-body-medium">{insight.title}</h3>
              <p className="text-body">{insight.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Светлая карточка «3 формата» (Figma 7542:8286). */
function FormatsCard({ value, caption }: CaseResearchRespondentsContent["formats"]) {
  return (
    <div className="relative h-premium-research-card overflow-hidden rounded-card max-sm:h-auto bg-card">
      {/* В макете цифра отцентрована по точке 50% − 98.5px = 37px */}
      <p className="absolute top-6 left-[37px] -translate-x-1/2 text-metric leading-metric-steps whitespace-nowrap italic">
        <GradientText gradient="--gradient-premium-formats">{value}</GradientText>
      </p>
      <div className="absolute inset-x-5 top-[90px] max-sm:static max-sm:mx-5 max-sm:mt-[90px] max-sm:mb-6">
        <StatCaption value={caption} className="w-[224px] text-body" />
      </div>
    </div>
  );
}

/** Тёмная карточка «8 респондентов» (Figma 7542:8289). */
function RespondentsCard({ value, avatars, more, caption }: CaseResearchRespondentsContent["respondents"]) {
  return (
    <div className="relative isolate h-premium-research-card overflow-hidden rounded-card max-sm:h-auto text-on-dark [background:var(--premium-respondents-bg)]">
      <CardGlow glows={GLOWS} />

      <p className="absolute top-[23px] left-5 text-metric max-sm:top-6 whitespace-nowrap italic">
        <GradientText gradient="--gradient-premium-respondents">{value}</GradientText>
      </p>

      {/* Аватары 28×28 с шагом 16px, подпись через 6px */}
      <div className="absolute top-[102px] left-5 flex max-sm:relative max-sm:top-0 max-sm:mt-[103px] max-sm:mb-6 items-center gap-1.5">
        <div aria-hidden="true" className="flex -space-x-3">
          {avatars.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element -- точный экспорт из макета, без оптимизатора
            <img key={src} src={src} alt="" width={28} height={28} className="relative size-7 max-w-none" />
          ))}
          <span className="relative flex size-7 items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG из макета */}
            <img src={`${ASSETS}/respondents-more.svg`} alt="" width={28} height={28} className="absolute inset-0 max-w-none" />
            <span className="relative text-card-note">{more}</span>
          </span>
        </div>
        <p className="text-body whitespace-nowrap">{caption}</p>
      </div>
    </div>
  );
}
