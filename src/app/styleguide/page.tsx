import type { Metadata } from "next";
import { CaseNav } from "@/components/CaseNav";
import { ColorSwatch } from "@/components/styleguide/ColorSwatch";
import { TextSpecimen } from "@/components/styleguide/TextSpecimen";
import { caseNav } from "@/data/case-page";
import { colorTokens, textTokens } from "@/data/styleguide";
import { enterIn, sectionIndex } from "@/lib/enter-in";

// Временная страница для сверки токенов с Figma.
export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

export default function StyleguidePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-4 pt-page-top-mobile pb-10 sm:px-6 sm:pt-10 lg:px-8">
      {/* «← Назад» — только ниже lg; до контента — gap-12 (48px) */}
      <div className="lg:hidden" {...enterIn(0)}>
        <CaseNav nav={{ back: caseNav.back, sections: [] }} />
      </div>

      <header className="flex flex-col gap-1" {...enterIn(0)}>
        <h1 className="text-display">Styleguide</h1>
        <p className="text-body text-muted">
          «Figma» — значение из макета, «CSS» — что реально посчитал браузер. ✓ — совпадает.
        </p>
      </header>

      <section className="flex flex-col gap-6" {...enterIn(sectionIndex(0))}>
        <h2 className="text-label text-muted">Цвета</h2>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {colorTokens.map((token) => (
            <ColorSwatch key={token.name} token={token} />
          ))}
        </div>
      </section>

      <section className="flex flex-col" {...enterIn(sectionIndex(1))}>
        <h2 className="text-label text-muted">Текст</h2>
        {textTokens.map((token) => (
          <TextSpecimen key={token.name} token={token} />
        ))}
      </section>
    </main>
  );
}
