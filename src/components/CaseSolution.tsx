import { SectionTitle } from "@/components/SectionTitle";
import { SolutionShot } from "@/components/SolutionShot";
import type { CaseSolutionContent } from "@/data/types";

/**
 * Блок «Решение: три этапа» (Figma 7499:3243). Этапы через 56px;
 * в этапе: заголовок и подзаголовок (6px), затем карточки с экранами —
 * по 40px от текста и друг от друга. Дополнение этапа (абзац + экран
 * с подписью, Figma 7499:3275) — через 56px после экранов, внутри него 40px.
 */
export function CaseSolution({ content }: { content: CaseSolutionContent }) {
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
