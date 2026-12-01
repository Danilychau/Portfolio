import { Suspense } from "react";

import { CaseAbout } from "@/components/CaseAbout";
import { cases } from "@/data/cases";
import { caseContents, caseNav } from "@/data/case-page";

export function generateStaticParams() {
  return cases.map(({ slug }) => ({ slug }));
}

/**
 * Разделы кейса друг за другом, шаг gap-block 56px (Figma 7499:2999).
 * Сверстан блок «О продукте», остальные пока пустые.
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
          {id === "about" && (
            <Suspense fallback={null}>
              <About params={params} />
            </Suspense>
          )}
        </section>
      ))}
    </div>
  );
}

async function About({ params }: Pick<PageProps<"/cases/[slug]">, "params">) {
  const { slug } = await params;
  const content = caseContents.find((item) => item.slug === slug);
  return content ? <CaseAbout content={content.about} /> : null;
}
