import { Suspense } from "react";

import { CaseAbout } from "@/components/CaseAbout";
import { CaseContext } from "@/components/CaseContext";
import { CaseProblem } from "@/components/CaseProblem";
import { CaseResearch } from "@/components/CaseResearch";
import { CaseSolution } from "@/components/CaseSolution";
import { CaseTask } from "@/components/CaseTask";
import { cases } from "@/data/cases";
import { caseContents, caseNav } from "@/data/case-page";

export function generateStaticParams() {
  return cases.map(({ slug }) => ({ slug }));
}

/**
 * Разделы кейса друг за другом, шаг gap-block 56px (Figma 7499:2999).
 * Сверстаны блоки «О продукте», «Контекст», «Проблема», «Задача», «Исследование» и «Решение», остальные пока пустые.
 * id секций — якоря бокового меню; scroll-mt-page-top ставит раздел
 * после перехода по якорю в 80px от верха — на уровень меню.
 *
 * params читаются только внутри <Suspense> — с Cache Components чтение
 * на уровне страницы блокирует мгновенную навигацию. Для slug из
 * generateStaticParams контент всё равно попадает в статический HTML.
 * 404 для неизвестного slug добавим, когда будут готовы все блоки.
 */
export default function CasePage({ params }: PageProps<"/cases/[slug]">) {
  return (
    <div className="flex flex-col gap-block">
      {caseNav.sections.map(({ id }) => (
        <section key={id} id={id} data-slot={`case-${id}`} className="scroll-mt-page-top">
          {(id === "about" || id === "context" || id === "problem" || id === "task" || id === "research" || id === "solution") && (
            <Suspense fallback={null}>
              <Section id={id} params={params} />
            </Suspense>
          )}
        </section>
      ))}
    </div>
  );
}

async function Section({
  id,
  params,
}: { id: "about" | "context" | "problem" | "task" | "research" | "solution" } & Pick<PageProps<"/cases/[slug]">, "params">) {
  const { slug } = await params;
  const content = caseContents.find((item) => item.slug === slug);
  if (!content) return null;
  if (id === "about") return <CaseAbout content={content.about} />;
  if (id === "context") return <CaseContext content={content.context} />;
  if (id === "problem") return <CaseProblem content={content.problem} />;
  if (id === "task") return <CaseTask content={content.task} />;
  if (id === "research") return <CaseResearch content={content.research} />;
  return <CaseSolution content={content.solution} />;
}
