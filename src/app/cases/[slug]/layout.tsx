import { CaseNav } from "@/components/CaseNav";
import { caseNav } from "@/data/case-page";

/**
 * Каркас внутренней страницы кейса (Figma 7499:2999).
 *
 * Мобильные (< lg): колонка 550px по центру с полями page-gutter 20px,
 * как на главной; меню скрыто.
 * lg и шире: сетка grid-cols-case-page —
 *   [меню 109px в 80px от края + зазор ≥ 16px] [колонка 550px] [остаток].
 * Колонка стоит по центру, как на главной, а меню не наезжает на неё.
 * Меню липкое: top-page-top держит его в 80px от верха окна — там же,
 * где оно стоит в начале страницы (Figma: nav y=80).
 */
export default function CaseLayout({ children }: LayoutProps<"/cases/[slug]">) {
  return (
    <div className="flex flex-1 justify-center bg-background px-page-gutter pt-page-top pb-page-bottom lg:grid lg:grid-cols-case-page lg:items-start lg:px-0">
      <aside data-slot="case-nav" className="hidden lg:sticky lg:top-page-top lg:ml-nav-offset lg:block lg:w-nav">
        <CaseNav nav={caseNav} />
      </aside>

      <main data-slot="case-content" className="w-full max-w-column">
        {children}
      </main>
    </div>
  );
}
