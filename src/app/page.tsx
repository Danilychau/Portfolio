import { CaseCard, toCaseCardProps } from "@/components/CaseCard";
import { CasesHeading } from "@/components/CasesHeading";
import { cases } from "@/data/cases";
import { caseContents } from "@/data/case-page";
import { Footer } from "@/components/Footer";
import { HomeIntro } from "@/components/HomeIntro";
import { Intro } from "@/components/Intro";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SoundToggle } from "@/components/SoundToggle";
import { casesHeading, profile } from "@/data/portfolio";

/** Кейсы, у которых уже есть своя страница — их карточки ведут на /cases/<slug>. */
const casesWithPage = new Set(caseContents.map(({ slug }) => slug));

export default function Home() {
  return (
    <main className="flex flex-1 flex-col bg-background px-page-gutter pb-page-bottom">
      {/*
        Первый экран: окно минус «Кейсы» — заголовок виден внизу без скролла, карточки
        начинаются сразу под краем окна. Шапка на 40px выше середины окна.
        На очень низких окнах растёт по контенту.
      */}
      <section
        data-slot="hero"
        className="flex min-h-hero flex-col items-center justify-center pt-hero-top-mobile pb-hero-bottom-mobile sm:pt-hero-top sm:pb-hero-bottom"
      >
        <div className="w-full max-w-column">
          {/* Шапка: аватар, имя, опыт, описание, ссылки */}
          <Intro />
        </div>
      </section>

      {/* Кейсы и футер: по центру, в одну линию с шапкой. До md — во всю ширину, от md — 550px */}
      <div className="mx-auto flex w-full flex-col gap-footer md:max-w-column">
        {/* Секция «Кейсы» */}
        <section id="cases" data-slot="cases" className="flex flex-col gap-heading">
          {/* Заголовок-плашка «↓ Кейсы» */}
          {/* Интро: после шапки по очереди проявляются «Кейсы», карточки, футер */}
          {/* z-41: над блюром у нижнего края окна (z-40), иначе на первом экране заголовок размыт */}
          <div data-intro-part="section" className="relative z-41">
            <CasesHeading heading={casesHeading} />
          </div>

          {/* Список кейсов */}
          <ul className="flex flex-col gap-case">
            {cases.map((item) => (
              <li key={item.slug} data-intro-part="section">
                <CaseCard
                  {...toCaseCardProps(item)}
                  href={casesWithPage.has(item.slug) ? `/cases/${item.slug}` : undefined}
                />
              </li>
            ))}
          </ul>
        </section>

        {/* Футер: город и живое время (100px от последнего кейса, 20px до низа) */}
        <Footer location={profile.location} introSection />
      </div>

      {/*
        Кнопка звуков: зафиксирована в правом нижнем углу окна, в 32px от правого
        и нижнего края — как счётчик скролла от правого и верхнего (corner-*). Вне шапки:
        анимация появления заперла бы z-index внутри неё под блюром (z-40).
        В интро проявляется вместе с блоком имени. До sm скрыта, а звуки там всегда
        включены (ALWAYS_ON_QUERY в src/lib/interaction-sound.ts).
      */}
      <div data-intro-part="bar" className="fixed right-corner-right bottom-corner-bottom z-50 max-sm:hidden">
        <SoundToggle />
      </div>

      {/* Счётчик скролла в правом верхнем углу — только на главной */}
      <ScrollProgress />

      {/*
        Появление: один раз за вкладку — сплэш и интро с волной блюра (src/lib/home-intro.ts),
        при возврате и F5 страница сразу стоит целиком.
      */}
      <HomeIntro />
    </main>
  );
}
