import { ContactButton } from "@/components/ContactButton";
import { GooeyTooltip } from "@/components/GooeyTooltip";
import { RichText } from "@/components/RichText";
import { RoleGlitch } from "@/components/RoleGlitch";
import { RotatingWords } from "@/components/RotatingWords";
import { contacts, profile } from "@/data/portfolio";
import type { RichText as RichTextValue } from "@/data/types";
import { formatMonthYear, toDateTimeAttr } from "@/lib/format";

/** Адреса сайтов для подсказок — в порядке ссылок абзаца, без https://. */
function siteLabels(paragraph: RichTextValue): string[] {
  return paragraph.flatMap((part) =>
    typeof part !== "string" && "project" in part && "href" in part.project
      ? [part.project.href.replace("https://", "")]
      : [],
  );
}

/** Шапка: мини-аватар с именем, опыт, описание, ссылки (Figma 7580:2977, блок имени — 2450:11691). */
export function Intro() {
  const { name, roles, photo, updatedAt, experience, bio, availability } = profile;
  const links = [contacts.cv, ...contacts.links];

  return (
    <header className="flex flex-col items-start gap-intro-text">
      {/* Блок имени. Кнопка звуков — в правом нижнем углу окна (SoundToggle на странице) */}
      <div data-intro-part="bar" data-splash-host className="flex items-start self-stretch">
        {/* Имя, должность, дата (Figma 2450:11691): группа «имя + должность» с gap 2, до даты 8 */}
        <div className="flex flex-col items-start gap-intro-name">
          <div className="flex flex-col items-start gap-intro-role">
            {/*
              Мини-аватар 18×18 и имя в одну строку, через 6px, по центру. Строка целиком прилетает
              из сплэша (src/lib/splash.ts), слои data-splash-* — для него, на вёрстку не влияют.
            */}
            <div data-splash-row className="flex items-center gap-intro-name-row">
              {/*
                Мимо next/image: файлы уменьшены заранее точно под 18px × плотность экрана,
                иначе браузер сжимает большой кадр грубым фильтром и лицо пикселит.
              */}
              <span data-splash-pop className="block shrink-0">
                <picture className="block">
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
              </span>
              <h1 className="relative text-body-medium">
                <span data-splash-name className="block">
                  {name}
                </span>
              </h1>
            </div>
            <p data-splash-rest>
              <RoleGlitch roles={roles} />
            </p>
          </div>
          <p data-splash-rest className="text-caption text-muted">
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
        <div key={index} data-intro-part="hero">
          <GooeyTooltip anchor="link" labels={siteLabels(paragraph)}>
            <p>
              <RichText value={paragraph} splitWords />
            </p>
          </GooeyTooltip>
        </div>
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
