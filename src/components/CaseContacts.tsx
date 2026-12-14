import { ContactButton } from "@/components/ContactButton";
import { GooeyTooltip } from "@/components/GooeyTooltip";
import type { CaseContactsContent } from "@/data/types";

/**
 * Блок «Контакты» (Figma 7599:3163): линия 64×1 цвета rule, через 56px — текст 14/20 Regular (в макете Medium),
 * через 32px — кнопка Telegram 32×32. Кнопка и подсказка — те же, что в шапке главной (Intro).
 */
export function CaseContacts({ content: { text, link } }: { content: CaseContactsContent }) {
  return (
    <div className="flex flex-col gap-block">
      <div aria-hidden="true" className="h-px w-16 bg-rule" />
      <div className="flex flex-col items-start gap-intro-links">
        <p className="text-body">{text}</p>
        <GooeyTooltip labels={[link.tooltip]}>
          <ul>
            <li>
              <ContactButton link={link} />
            </li>
          </ul>
        </GooeyTooltip>
      </div>
    </div>
  );
}
