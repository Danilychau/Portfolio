import { Suspense } from "react";

import { CaseAbout } from "@/components/CaseAbout";
import { CaseContacts } from "@/components/CaseContacts";
import { CaseContext } from "@/components/CaseContext";
import { CaseProblem } from "@/components/CaseProblem";
import { CaseResearch } from "@/components/CaseResearch";
import { CaseResult } from "@/components/CaseResult";
import { CaseSolution } from "@/components/CaseSolution";
import { CaseTask } from "@/components/CaseTask";
import { Footer } from "@/components/Footer";
import { cases } from "@/data/cases";
import { caseContacts, caseContents, caseNav } from "@/data/case-page";
import { profile } from "@/data/portfolio";
import type { CaseSectionId } from "@/data/types";

export function generateStaticParams() {
  return cases.map(({ slug }) => ({ slug }));
}

/**
 * Разделы кейса друг за другом, шаг gap-block 56px (Figma 7499:2999).
 * Блоки берутся из caseContents по slug; блок, которого у кейса ещё нет, не выводится
 * (idpay сверстан целиком, МТС Музыка — по блокам). После них — «Контакты»
 * и футер с живым временем, как на главной.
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
    <div className="flex flex-col gap-footer">
      <div className="flex flex-col gap-block">
        {caseNav.sections.map(({ id }) => (
          // empty:hidden — блок, которого у кейса ещё нет, не оставляет пустой шаг gap-block.
          <section key={id} id={id} data-slot={`case-${id}`} className="scroll-mt-page-top empty:hidden">
            <Suspense fallback={null}>
              <Section id={id} params={params} />
            </Suspense>
          </section>
        ))}

        {/* Контакты (Figma 7499:3088): через gap-block 56px после «Результата» */}
        <div data-slot="case-contacts">
          <CaseContacts content={caseContacts} />
        </div>
      </div>

      {/* Город и живое время (Figma 7499:3000) — тот же футер, что на главной:
          gap-footer 100px от контактов, pb-page-bottom 20px до низа (в макете 104 и 80) */}
      <Footer location={profile.location} />
    </div>
  );
}

/** Блок кейса по якорю. Нет контента для блока — ничего не выводит. */
async function Section({
  id,
  params,
}: { id: CaseSectionId } & Pick<PageProps<"/cases/[slug]">, "params">) {
  const { slug } = await params;
  const content = caseContents.find((item) => item.slug === slug);
  if (!content) return null;

  switch (id) {
    case "product":
      return content.about ? <CaseAbout content={content.about} /> : null;
    case "context":
      return content.context ? <CaseContext content={content.context} /> : null;
    case "problem":
      return content.problem ? <CaseProblem content={content.problem} /> : null;
    case "task":
      return content.task ? <CaseTask content={content.task} /> : null;
    case "research":
      return content.research ? <CaseResearch content={content.research} /> : null;
    case "solution":
      return content.solution ? <CaseSolution content={content.solution} /> : null;
    case "result":
      return content.result ? <CaseResult content={content.result} /> : null;
  }
}
