import Image from "next/image";

import type { ContactLink } from "@/data/types";

const buttonClass =
  "relative flex size-8 items-center justify-center overflow-hidden rounded-button motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out hover:scale-[1.04] active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** Кнопка-ссылка 32×32 (CV, Telegram, LinkedIn): шапка главной и «Контакты» кейсов. Подсказку при наведении даёт GooeyTooltip. */
export function ContactButton({ link }: { link: ContactLink }) {
  const { icon } = link;

  return (
    <a
      href={link.href}
      target={link.newTab ? "_blank" : undefined}
      rel={link.newTab ? "noopener noreferrer" : undefined}
      aria-label={link.ariaLabel}
      className={icon?.hasBackground ? buttonClass : `${buttonClass} bg-(image:--gradient-button)`}
    >
      {icon ? (
        <Image
          src={icon.src}
          alt=""
          width={icon.width}
          height={icon.height}
          className="absolute block max-w-none"
          // Размер и координаты иконки — как в макете.
          style={{ left: icon.x, top: icon.y, width: icon.width, height: icon.height }}
        />
      ) : (
        <span className="text-button text-on-dark opacity-90">{link.label}</span>
      )}
    </a>
  );
}
