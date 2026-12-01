import { RichText } from "@/components/RichText";
import type { CaseContactsContent } from "@/data/types";

/**
 * Блок «Контакты» (Figma 7499:3088): линия 64×1 цвета rule,
 * через 56px — текст 14/20 Regular, «Telegram» — ссылка 14/20 Medium.
 */
export function CaseContacts({ content }: { content: CaseContactsContent }) {
  return (
    <div className="flex flex-col gap-block">
      <div aria-hidden="true" className="h-px w-16 bg-rule" />
      <p className="text-body">
        <RichText value={content.text} />
      </p>
    </div>
  );
}
