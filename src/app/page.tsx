import { CaseCard, toCaseCardProps } from "@/components/CaseCard";
import { CasesHeading } from "@/components/CasesHeading";
import { cases } from "@/data/cases";
import { caseContents } from "@/data/case-page";
import { Footer } from "@/components/Footer";
import { Intro } from "@/components/Intro";
import { SoundToggle } from "@/components/SoundToggle";
import { casesHeading, profile } from "@/data/portfolio";
import { enterIn, sectionIndex } from "@/lib/enter-in";

/** Кейсы, у которых уже есть своя страница — их карточки ведут на /cases/<slug>. */
const casesWithPage = new Set(caseContents.map(({ slug }) => slug));

export default function Home() {
  return (
    <main className="flex flex-1 justify-center bg-background px-page-gutter pt-page-top-mobile sm:pt-page-top pb-page-bottom">
      {/* Центральная колонка: 550px на десктопе, 100% минус поля 20px на мобильных */}
      <div className="flex w-full max-w-column flex-col gap-footer">
        <div className="flex flex-col gap-16">
          {/* Шапка: аватар, имя, опыт, описание, ссылки. 64px до «Кейсов» */}
          <div {...enterIn(0)}>
            <Intro />
          </div>

          {/* Секция «Кейсы» */}
          <section id="cases" data-slot="cases" className="flex flex-col gap-heading">
            {/* Заголовок-плашка «↓ Кейсы» */}
            {/* Появление сверху вниз: шапка, «Кейсы», карточки по одной, футер */}
            <div {...enterIn(sectionIndex(0))}>
              <CasesHeading heading={casesHeading} />
            </div>

            {/* Список кейсов */}
            <ul className="flex flex-col gap-case">
              {cases.map((item, index) => (
                <li key={item.slug} {...enterIn(sectionIndex(index + 1))}>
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
        <Footer location={profile.location} enterIndex={sectionIndex(cases.length + 1)} />
      </div>

      {/*
        Кнопка звуков: зафиксирована в правом нижнем углу окна, в 32px от правого
        и нижнего края — как меню кейса от левого края (nav-offset). Вне шапки:
        анимация появления [data-in] заперла бы z-index внутри неё под блюром (z-40).
      */}
      <div {...enterIn(0)} className="fixed right-nav-offset bottom-nav-offset z-50">
        <SoundToggle />
      </div>
    </main>
  );
}
