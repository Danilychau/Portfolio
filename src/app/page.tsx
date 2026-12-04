import { CaseCard, toCaseCardProps } from "@/components/CaseCard";
import { CasesHeading } from "@/components/CasesHeading";
import { cases } from "@/data/cases";
import { caseContents } from "@/data/case-page";
import { Footer } from "@/components/Footer";
import { Intro } from "@/components/Intro";
import { casesHeading, profile } from "@/data/portfolio";

/** Кейсы, у которых уже есть своя страница — их карточки ведут на /cases/<slug>. */
const casesWithPage = new Set(caseContents.map(({ slug }) => slug));

export default function Home() {
  return (
    <main className="flex flex-1 justify-center bg-background px-page-gutter pt-page-top-mobile sm:pt-page-top pb-page-bottom">
      {/* Центральная колонка: 550px на десктопе, 100% минус поля 20px на мобильных */}
      <div className="flex w-full max-w-column flex-col gap-footer">
        <div className="flex flex-col gap-16">
          {/* Шапка: аватар, имя, опыт, описание, ссылки. 64px до «Кейсов» */}
          <Intro />

          {/* Секция «Кейсы» */}
          <section id="cases" data-slot="cases" className="flex flex-col gap-heading">
            {/* Заголовок-плашка «↓ Кейсы» */}
            <CasesHeading heading={casesHeading} />

            {/* Список кейсов */}
            <ul className="flex flex-col gap-case">
              {cases.map((item) => (
                <li key={item.slug}>
                  <CaseCard
                    {...toCaseCardProps(item)}
                    href={casesWithPage.has(item.slug) ? `/cases/${item.slug}` : undefined}
                  />
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Футер: город и живое время (100px от последнего кейса, 20px до низа) */}
        <Footer location={profile.location} />
      </div>
    </main>
  );
}
