import Image from "next/image";

import { GooeyTooltip } from "@/components/GooeyTooltip";
import { RichText } from "@/components/RichText";
import { RotatingWords } from "@/components/RotatingWords";
import { contacts, profile } from "@/data/portfolio";
import type { ContactLink } from "@/data/types";
import { formatMonthYear, toDateTimeAttr } from "@/lib/format";

const buttonClass =
  "relative flex size-8 items-center justify-center overflow-hidden rounded-button motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out hover:scale-[1.04] active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

function ContactButton({ link }: { link: ContactLink }) {
  const { icon } = link;

  return (
    <a
      href={link.href}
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

/** Шапка: аватар, имя, опыт, описание, ссылки (Figma 7580:2977). */
export function Intro() {
  const { name, role, photo, updatedAt, experience, bio, availability } = profile;
  const links = [contacts.cv, ...contacts.links];

  return (
    <header className="flex flex-col items-start gap-intro-text">
      {/* Фото 58×58 поверх круга 60×60: видна обводка 1px */}
      <div className="relative size-15 shrink-0">
        <Image src="/images/intro/avatar-ring.svg" alt="" width={60} height={60} className="absolute inset-0" />
        <Image
          src={photo.src}
          alt={photo.alt}
          width={58}
          height={58}
          preload
          // Файл из Figma уже в нужном размере (2x), пережимать его не нужно.
          unoptimized
          className="absolute top-px left-px"
        />
      </div>

      <div className="flex flex-col gap-intro-name">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-body-medium">{name}</h1>
          <p>{role}</p>
        </div>
        <p className="text-caption text-muted">
          Обновлено <time dateTime={toDateTimeAttr(updatedAt)}>{formatMonthYear(updatedAt)}</time>
        </p>
      </div>

      <div className="flex flex-col">
        <p className="text-display">{experience.value}</p>
        <p>
          <RichText value={experience.label} />
        </p>
      </div>

      {bio.map((paragraph, index) => (
        <p key={index}>
          <RichText value={paragraph} underlineLinks />
        </p>
      ))}

      <div className="flex flex-col items-start gap-intro-links">
        <RotatingWords {...availability} />
        <nav aria-label="Контакты">
          <GooeyTooltip labels={links.map((link) => link.tooltip)}>
            <ul className="flex items-center gap-intro-links-gap">
              {links.map((link) => (
                <li key={link.label}>
                  <ContactButton link={link} />
                </li>
              ))}
            </ul>
          </GooeyTooltip>
        </nav>
      </div>
    </header>
  );
}
