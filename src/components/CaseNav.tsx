"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { scrollToElement } from "@/lib/smooth-scroll";
import type { CaseNavContent, CaseSectionId } from "@/data/types";

/**
 * Линия срабатывания scroll-spy: раздел становится активным, когда его
 * верх поднимается выше 40% высоты окна. IntersectionObserver с нижним
 * rootMargin −60% сообщает ровно о пересечениях этой линии.
 */
const SPY_ROOT_MARGIN = "0px 0px -60% 0px";

/**
 * Боковое меню страницы кейса (Figma 7499:3230): «← Назад» и якоря
 * на разделы. Липкое, в 80px от верха окна — на той же высоте, где
 * стоит в начале страницы. Ниже lg остаётся только «← Назад».
 *
 * Состояния пунктов: в макете все пункты text-muted (#8b8b8b), hover
 * и active не нарисованы — подсвечиваем основным цветом text-foreground.
 */
export function CaseNav({ nav }: { nav: CaseNavContent }) {
  const [active, setActive] = useState<CaseSectionId | null>(null);
  // После клика по пункту scroll-spy молчит, пока человек сам не прокрутит
  // страницу: иначе пункты по пути мигают подсветкой, а у коротких разделов
  // («Контекст», «Задача») подсветка после прокрутки уходит на следующий —
  // его верх тоже оказывается выше линии.
  const pinned = useRef(false);

  useEffect(() => {
    const sections = nav.sections
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const spyLine = () => window.innerHeight * 0.4;

    const update = () => {
      if (pinned.current) return;
      // Долистали до конца — активен последний раздел, даже если он
      // короткий и не дотянулся до линии.
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
      if (atBottom) {
        setActive(sections[sections.length - 1].id as CaseSectionId);
        return;
      }
      // Последний раздел, чей верх выше линии; выше первого — ничего.
      let current: CaseSectionId | null = null;
      for (const el of sections) {
        if (el.getBoundingClientRect().top <= spyLine()) current = el.id as CaseSectionId;
      }
      setActive(current);
    };

    const observer = new IntersectionObserver(update, {
      rootMargin: SPY_ROOT_MARGIN,
      threshold: 0,
    });
    sections.forEach((el) => observer.observe(el));

    // Конец скролла: проверяем, не долистали ли до низа (короткий последний
    // раздел линию не пересекает).
    // В Safari до 26.2 события scrollend нет: концом считаем паузу в scroll.
    const hasScrollEnd = "onscrollend" in window;
    let scrollPause: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      clearTimeout(scrollPause);
      scrollPause = setTimeout(update, 100);
    };
    if (hasScrollEnd) window.addEventListener("scrollend", update);
    else window.addEventListener("scroll", onScroll, { passive: true });

    // Человек сам взялся за прокрутку — колесо, касание, перетаскивание
    // полосы, клавиши — scroll-spy снова ведёт подсветку.
    const unpin = () => {
      pinned.current = false;
    };
    const unpinEvents = ["wheel", "pointerdown", "keydown"] as const;
    unpinEvents.forEach((type) => window.addEventListener(type, unpin, { passive: true }));

    return () => {
      observer.disconnect();
      window.removeEventListener("scrollend", update);
      window.removeEventListener("scroll", onScroll);
      clearTimeout(scrollPause);
      unpinEvents.forEach((type) => window.removeEventListener(type, unpin));
    };
  }, [nav.sections]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, id: CaseSectionId) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();

    pinned.current = true;
    setActive(id);
    // Отступ сверху задаёт scroll-margin секции (scroll-mt-page-top).
    scrollToElement(target);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <div className="flex flex-col items-start gap-nav-menu">
      {/* «← Назад»: иконка 24×24 + 14/20 Regular; с lg — трекинг -0.5px, блок 32px, по центру */}
      <Link
        href={nav.back.href}
        // Место на главной восстанавливает она сама (src/lib/home-scroll.ts).
        scroll={false}
        className="flex items-center gap-nav-back text-body text-muted lg:h-nav-back-row lg:tracking-nav-back transition-colors duration-200 hover:text-foreground focus-visible:text-foreground"
      >
        <span
          aria-hidden="true"
          className="-ml-nav-icon-inset size-6 shrink-0 lg:ml-0 bg-current mask-(--icon-back) mask-size-[100%_100%] mask-no-repeat"
        />
        {nav.back.label}
      </Link>

      {/* Разделы: 13/16 Regular, трекинг -0.4px, поля 6px сверху и снизу — шаг 28px */}
      <nav aria-label="Разделы кейса" className="hidden w-full lg:block">
        <ul className="flex w-full flex-col">
          {nav.sections.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(event) => handleClick(event, id)}
                aria-current={active === id ? "location" : undefined}
                className="block py-nav-item-y text-nav-item text-muted transition-colors duration-200 hover:text-foreground focus-visible:text-foreground aria-[current=location]:text-foreground"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
