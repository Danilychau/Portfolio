import { SectionTitle } from "@/components/SectionTitle";
import type { CaseTextSection } from "@/data/types";

/** Блок «Контекст» (Figma 7499:3002): заголовок с линией и абзац, между ними 24px. */
export function CaseContext({ content }: { content: CaseTextSection }) {
  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{content.title}</SectionTitle>
      <p className="text-body-medium">{content.text}</p>
    </div>
  );
}
