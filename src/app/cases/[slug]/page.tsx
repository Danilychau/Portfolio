import { CaseAbout } from "@/components/CaseAbout";
import { CaseContacts } from "@/components/CaseContacts";
import { CaseContext } from "@/components/CaseContext";
import { CaseMotion } from "@/components/CaseMotion";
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

/** Переход может ждать страницу: отключает предупреждение Next о чтении params вне <Suspense>. */
export const instant = false;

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
 * Ряды карточек и картинок (data-reveal) всплывают при скролле (CaseMotion).
 *
 * params читаются на уровне страницы, без <Suspense>: переход ждёт кейс целиком.
 * Иначе Next сначала показывает общий для всех кейсов каркас, где вместо разделов
 * пусто, и вверху экрана мелькают контакты и футер. Ждать обычно не приходится:
 * карточка на главной загружает кейс заранее (prefetch в CaseCard).
 * 404 для неизвестного slug добавим, когда будут готовы все блоки.
 */
export default async function CasePage({ params }: PageProps<"/cases/[slug]">) {
  const { slug } = await params;

  return (
    <div className="flex flex-col gap-footer">
      <div className="flex flex-col gap-block">
        <Sections slug={slug} />

        {/* Контакты (Figma 7599:3163): через gap-block 56px после «Результата» */}
        <div id="contacts" data-slot="case-contacts" className="scroll-mt-page-top">
          <CaseContacts content={caseContacts} />
        </div>
      </div>

      {/* Город и живое время (Figma 7499:3000) — тот же футер, что на главной:
          gap-footer 100px от контактов, pb-page-bottom 20px до низа (в макете 104 и 80) */}
      <Footer location={profile.location} />
    </div>
  );
}

/** Разделы кейса в порядке его меню. */
function Sections({ slug }: { slug: string }) {
  const content = getCaseContent(slug);

  const sections = getCaseNav(slug).sections.map((section, index) => (
    // empty:hidden — у неизвестного slug секция пустая и не оставляет пустой шаг gap-block.
    <section
      key={section.id}
      id={section.id}
      data-slot={`case-${section.id}`}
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

  return (
    <>
      {sections}
      <CaseMotion />
    </>
  );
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
