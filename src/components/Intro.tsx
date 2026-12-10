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

/** Шапка: мини-аватар с именем, опыт, описание, ссылки (Figma 7580:2977, блок имени — 2450:11691). */
export function Intro() {
  const { name, role, photo, updatedAt, experience, bio, availability } = profile;
  const links = [contacts.cv, ...contacts.links];

  return (
    <header className="flex flex-col items-start gap-intro-text">
      {/* Блок имени. Кнопка звуков — в правом нижнем углу окна (SoundToggle на странице) */}
      <div data-intro-part="bar" className="flex items-start self-stretch">
        {/* Имя, должность, дата (Figma 2450:11691): группа «имя + должность» с gap 2, до даты 8 */}
        <div className="flex flex-col items-start gap-intro-name">
          <div className="flex flex-col items-start gap-intro-role">
            {/* Мини-аватар 18×18 и имя в одну строку, через 6px, по центру */}
            <div className="flex items-center gap-intro-name-row">
              {/*
                Мимо next/image: файлы уменьшены заранее точно под 18px × плотность экрана,
                иначе браузер сжимает большой кадр грубым фильтром и лицо пикселит.
              */}
              <picture className="shrink-0">
                {photo.webpSrcSet && <source type="image/webp" srcSet={photo.webpSrcSet} sizes="18px" />}
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={18}
                  height={18}
                  fetchPriority="high"
                  decoding="async"
                  className="block size-avatar-mini rounded-avatar-mini bg-(image:--gradient-avatar-mini) object-cover"
                />
              </picture>
              <h1 className="text-body-medium">{name}</h1>
            </div>
            <p>{role}</p>
          </div>
          <p className="text-caption text-muted">
            Обновлено <time dateTime={toDateTimeAttr(updatedAt)}>{formatMonthYear(updatedAt)}</time>
          </p>
        </div>
      </div>

      <div data-intro-part="label" className="flex flex-col">
        <p className="text-display">{experience.value}</p>
        <p>
          <RichText value={experience.label} />
        </p>
      </div>

      {/* Описание: в интро проявляется по словам */}
      {bio.map((paragraph, index) => (
        <p key={index} data-intro-part="hero">
          <RichText value={paragraph} underlineLinks splitWords />
        </p>
      ))}

      <div className="flex flex-col items-start gap-intro-links">
        <div data-intro-part="cta">
          <RotatingWords {...availability} />
        </div>
        <nav aria-label="Контакты" data-intro-part="cta">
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
