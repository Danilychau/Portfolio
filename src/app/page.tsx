import { CaseCard, toCaseCardProps } from "@/components/CaseCard";
import { CasesHeading } from "@/components/CasesHeading";
import { cases } from "@/data/cases";
import { Intro } from "@/components/Intro";
import { casesHeading } from "@/data/portfolio";

export default function Home() {
  return (
    <main className="flex flex-1 justify-center bg-background px-page-gutter pt-page-top">
      {/* Центральная колонка: 550px на десктопе, 100% минус поля 20px на мобильных */}
      <div className="flex w-full max-w-column flex-col gap-section">
        {/* Шапка: аватар, имя, опыт, описание, ссылки */}
        <Intro />

        {/* Секция «Кейсы» */}
        <section id="cases" data-slot="cases" className="flex flex-col gap-heading">
          {/* Заголовок-плашка «↓ Кейсы» */}
          <CasesHeading heading={casesHeading} />

          {/* Список кейсов */}
          <ul className="flex flex-col gap-case">
            {cases.map((item) => (
              <li key={item.slug}>
                <CaseCard {...toCaseCardProps(item)} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
