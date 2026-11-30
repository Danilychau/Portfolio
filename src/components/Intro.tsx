import Image from "next/image";

import { RichText } from "@/components/RichText";
import { contacts, profile } from "@/data/portfolio";
import type { ContactLink } from "@/data/types";
import { formatMonthYear, toDateTimeAttr } from "@/lib/format";

/**
 * Подложка — как в Figma: 32×32, скругление 13.333 (corner smoothing 0),
 * линейный градиент #202020 → #000. Обводки и эффектов у узла нет.
 */
const buttonClass =
  "relative block size-8 overflow-hidden rounded-button bg-(image:--gradient-button) motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out hover:scale-[1.04] active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

function ContactButton({ link }: { link: ContactLink }) {
  const { icon } = link;

  return (
    <a href={link.href} aria-label={link.ariaLabel} className={buttonClass}>
      <Image
        src={icon.src}
        alt=""
        width={icon.width}
        height={icon.height}
        className="absolute block max-w-none"
        // Глиф стоит на тех же координатах, что в макете.
        style={{ left: icon.x, top: icon.y }}
      />
    </a>
  );
}

/** Шапка: аватар, имя, опыт, описание, ссылки (Figma: img+content). */
export function Intro() {
  const { name, role, photo, updatedAt, experience, bio } = profile;
  const links = [contacts.cv, ...contacts.links];

  return (
    <header className="flex flex-col items-start gap-intro-avatar">
      {/* Обводка в Figma — OUTSIDE, поэтому рисуется псевдоэлементом снаружи и не влияет на раскладку. */}
      <div className="relative h-16 w-[62px] shrink-0 rounded-avatar bg-(image:--gradient-avatar) after:pointer-events-none after:absolute after:-inset-(--avatar-stroke-width) after:bg-(image:--avatar-stroke) after:bg-size-[100%_100%] after:content-['']">
        <div className="absolute inset-0 overflow-hidden rounded-avatar">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={1045}
            height={1505}
            sizes="54px"
            preload
            // Кадрирование фото — как в макете.
            className="absolute top-[-3.56%] left-[8.77%] h-[119.38%] w-[85.96%] max-w-none"
          />
        </div>
      </div>

      <div className="flex w-full flex-col items-start gap-intro-links">
        <div className="flex w-full flex-col items-start gap-intro-text">
          <div className="flex flex-col gap-intro-name">
            <div className="flex flex-col gap-0.5">
              <h1 className="text-body-medium">{name}</h1>
              <p>{role}</p>
            </div>
            <p className="text-caption text-muted">
              Обновлено{" "}
              <time dateTime={toDateTimeAttr(updatedAt)}>{formatMonthYear(updatedAt)}</time>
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
              <RichText value={paragraph} />
            </p>
          ))}
        </div>

        <nav aria-label="Контакты">
          <ul className="flex items-center gap-intro-links-gap">
            {links.map((link) => (
              <li key={link.label}>
                <ContactButton link={link} />
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
