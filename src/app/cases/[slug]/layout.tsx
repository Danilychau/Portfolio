import { Suspense } from "react";

import { CaseNav } from "@/components/CaseNav";
import { getCaseNav } from "@/data/case-page";
import { enterIn } from "@/lib/enter-in";

/**
 * Каркас внутренней страницы кейса (Figma 7499:2999).
 *
 * Мобильные (< lg): колонка 550px по центру с полями page-gutter 20px,
 * как на главной; от меню остаётся «← Назад» над контентом,
 * до контента — nav-content 48px.
 * lg и шире: сетка grid-cols-case-page —
 *   [меню 109px в 32px от края + зазор ≥ 16px] [колонка 550px] [остаток].
 * Колонка стоит по центру, как на главной, а меню не наезжает на неё.
 * Меню липкое: top-page-top держит его в 80px от верха окна — там же,
 * где оно стоит в начале страницы (Figma: nav y=80).
 * Пункты меню — свои у каждого кейса (getCaseNav). params читаются
 * внутри <Suspense>, как на странице; для slug из generateStaticParams
 * меню всё равно попадает в статический HTML.
 */
export default function CaseLayout({ children, params }: LayoutProps<"/cases/[slug]">) {
  return (
    <div className="flex flex-1 flex-col items-center bg-background px-page-gutter pt-page-top-mobile sm:pt-page-top pb-page-bottom lg:grid lg:grid-cols-case-page lg:items-start lg:px-0">
      <aside data-slot="case-nav" {...enterIn(0)} className="mb-nav-content w-full max-w-column lg:sticky lg:top-page-top lg:mb-0 lg:ml-nav-offset lg:w-nav">
        <Suspense fallback={null}>
          <Nav params={params} />
        </Suspense>
      </aside>

      <main data-slot="case-content" className="w-full max-w-column">
        {children}
      </main>
    </div>
  );
}

async function Nav({ params }: Pick<LayoutProps<"/cases/[slug]">, "params">) {
  const { slug } = await params;
  return <CaseNav nav={getCaseNav(slug)} />;
}
