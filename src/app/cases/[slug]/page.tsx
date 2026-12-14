import { Suspense, type CSSProperties } from "react";

import { CaseAbout } from "@/components/CaseAbout";
import { CaseContacts } from "@/components/CaseContacts";
import { CaseContext } from "@/components/CaseContext";
import { CaseProblem } from "@/components/CaseProblem";
import { CaseResearch } from "@/components/CaseResearch";
import { CaseResult } from "@/components/CaseResult";
import { CaseSectionStub } from "@/components/CaseSectionStub";
import { CaseSolution } from "@/components/CaseSolution";
import { CaseTask } from "@/components/CaseTask";
import { Footer } from "@/components/Footer";
import { cases } from "@/data/cases";
import { caseContacts, getCaseContent, getCaseNav } from "@/data/case-page";
import { profile } from "@/data/portfolio";
import type { CaseContent, CaseSectionLink } from "@/data/types";
import { enterIn, sectionIndex } from "@/lib/enter-in";

/**
 * Появление страницы: меню (0), разделы по очереди, затем «Контакты» и футер.
 * Контакты стоят вне <Suspense> и не знают slug — берём их место после самого
 * длинного кейса; они далеко внизу, лишняя пауза не видна.
 */
const maxSections = Math.max(...cases.map(({ slug }) => getCaseNav(slug).sections.length));
const contactsIndex = sectionIndex(maxSections);

export function generateStaticParams() {
  return cases.map(({ slug }) => ({ slug }));
}

/**
 * Разделы кейса друг за другом, шаг gap-block 56px (Figma 7499:2999).
 * Состав и порядок разделов — пункты меню кейса (getCaseNav), блоки — из
 * caseContents по slug. Блок, которого у кейса ещё нет, выводится заглушкой
 * (CaseSectionStub), чтобы якорь и scroll-spy уже работали.
 * После разделов — «Контакты» (#contacts) и футер с живым временем, как на главной.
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
        <Suspense fallback={null}>
          <Sections params={params} />
        </Suspense>

        {/* Контакты (Figma 7599:3163): через gap-block 56px после «Результата» */}
        <div id="contacts" data-slot="case-contacts" {...enterIn(contactsIndex)} className="scroll-mt-page-top">
          <CaseContacts content={caseContacts} />
        </div>
      </div>

      {/* Город и живое время (Figma 7499:3000) — тот же футер, что на главной:
          gap-footer 100px от контактов, pb-page-bottom 20px до низа (в макете 104 и 80) */}
      <Footer location={profile.location} enterIndex={sectionIndex(maxSections + 1)} />
    </div>
  );
}

/** Разделы кейса в порядке его меню. */
async function Sections({ params }: Pick<PageProps<"/cases/[slug]">, "params">) {
  const { slug } = await params;
  const content = getCaseContent(slug);
  // Свой цвет активной точки каруселей: переопределяем токен внутри разделов кейса.
  const indicator = content?.indicatorGradient
    ? ({ "--gradient-indicator": `var(${content.indicatorGradient})` } as CSSProperties)
    : undefined;

  return getCaseNav(slug).sections.map((section, index) => (
    // empty:hidden — у неизвестного slug секция пустая и не оставляет пустой шаг gap-block.
    <section
      key={section.id}
      id={section.id}
      data-slot={`case-${section.id}`}
      {...enterIn(sectionIndex(index))}
      style={{ ...enterIn(sectionIndex(index)).style, ...indicator }}
      className={
        content?.tightFirstGap && index === 0
          ? // Отступ после раздела — block-first 40px: вычитаем разницу с gap-block.
            "mb-[calc(var(--spacing-block-first)-var(--spacing-block))] scroll-mt-page-top empty:hidden"
          : "scroll-mt-page-top empty:hidden"
      }
    >
      {content ? <Section section={section} content={content} /> : null}
    </section>
  ));
}

/** Блок кейса по якорю; блока ещё нет — заглушка. */
function Section({ section, content }: { section: CaseSectionLink; content: CaseContent }) {
  const block = (() => {
    switch (section.id) {
      case "product":
      case "info":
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
  })();

  return block ?? <CaseSectionStub label={section.label} />;
}
