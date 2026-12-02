/**
 * Заглушка раздела кейса, пока блок не сверстан: держит высоту, чтобы
 * якорь и подсветка пункта меню при скролле уже работали.
 */
export function CaseSectionStub({ label }: { label: string }) {
  return (
    <div
      data-slot="case-section-stub"
      className="flex min-h-60 items-center justify-center rounded-2xl border border-dashed border-outline text-nav text-muted"
    >
      {label}
    </div>
  );
}
