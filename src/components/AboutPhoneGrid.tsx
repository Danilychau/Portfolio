import { CardGlow } from "@/components/CardGlow";
import { StatCaption } from "@/components/StatCaption";
import type { CaseAboutPhoneGrid, CaseMetric } from "@/data/types";

const ASSETS = "/cases/idpay-top-up";

/**
 * Сетка карточек «О продукте» у idpay «Пополнение счёта и СБП» (Figma 7530:4717):
 * sm+ — слева тёмная карточка 271×471 на три строки, справа метрики
 * 271×163 и две 271×146 через gap-bento 8px. Ниже sm — одна колонка во всю ширину.
 */
export function AboutPhoneGrid({ grid }: { grid: CaseAboutPhoneGrid }) {
  const [conversion, retention] = grid.metrics;

  return (
    <div data-reveal className="grid gap-bento sm:grid-cols-2">
      <PhoneCard {...grid.hero} />
      <LeadMetricCard metric={conversion} />
      <CenteredMetricCard metric={retention} />
      <ClicksCard {...grid.clicks} />
    </div>
  );
}

/** «СБП / новый способ пополнения» с экраном перевода (Figma 7530:4728). */
function PhoneCard({ title, text, phone, account }: CaseAboutPhoneGrid["hero"]) {
  return (
    <div className="relative isolate h-bento-phone overflow-hidden rounded-card bg-card-black sm:row-span-3">
      <CardGlow />

      {/*
        Телефон вместе с плашкой по кругу выезжает из-за правого края карточки
        в позицию макета и уезжает обратно — та же анимация feature-slide, что
        в «Быстрой идентификации» idpay (CaseAbout). Слой размером с карточку,
        поэтому 50% в --slide-from — половина её ширины. Старт за краем считаем
        по плашке, она левее телефона: полплашки 137.38px с обводкой минус сдвиг
        её центра (sm+ 30.74px, ниже sm −0.46px), +1–2px запаса.
      */}
      <div className="feature-slide absolute inset-0 [--slide-from:calc(50%+140px)] sm:[--slide-from:calc(50%+108px)]">
        {/*
          Телефон 246.586×501 в 139px от верха, центр на 31.2px правее середины карточки;
          снизу и справа его обрезает карточка (overflow-hidden). Экран растворяется
          в чёрном градиентом поверх картинки. Ниже sm карточка шире макетной,
          поэтому телефон стоит ровно по центру.
        */}
        <div className="absolute top-[139px] left-1/2 h-[501px] sm:left-[calc(50%+31.2px)] w-[246.586px] -translate-x-1/2 overflow-hidden rounded-[40.503px]">
          <picture>
            {phone.webpSrcSet && <source type="image/webp" srcSet={phone.webpSrcSet} />}
            {/* Мимо next/image: точный экспорт из макета, без оптимизатора */}
            <img
              src={phone.src}
              srcSet={phone.srcSet}
              width={phone.width}
              height={phone.height}
              alt={phone.alt}
              loading="lazy"
              decoding="async"
              className="size-full max-w-none object-cover"
            />
          </picture>
          <div aria-hidden="true" className="absolute inset-0 bg-(image:--gradient-phone-fade)" />
        </div>

        <AccountSheet {...account} />
      </div>

      {/* Заголовок в 24px сверху и 20px слева, подзаголовок 14/20 через 8px */}
      <div className="relative px-5 pt-6">
        <p className="text-card-headline text-on-dark italic">{title}</p>
        <StatCaption value={text} className="mt-2 w-[217px] text-card-body text-on-dark-muted" />
      </div>
    </div>
  );
}

/**
 * Плашка «Счет idpay / Пополнить через СБП» поверх экрана (Figma 7530:4733):
 * 273.833×110.942, центр в (50% + 30.74px, 50% + 61.11px) карточки — правый край
 * уходит за карточку; ниже sm — по центру карточки (на 0.46px левее телефона,
 * как в макете). Фон полупрозрачный с размытием того, что под ним.
 * Обводка 0.925px по центру контура — градиентное кольцо в ::before
 * (половина толщины снаружи), вырезанное маской по content-box.
 */
function AccountSheet({ name, balanceLabel, balance, action }: CaseAboutPhoneGrid["hero"]["account"]) {
  return (
    <div className="absolute top-[calc(50%+61.11px)] left-[calc(50%-0.46px)] flex sm:left-[calc(50%+30.74px)] h-[110.942px] w-[273.833px] -translate-1/2 flex-col justify-center gap-[15.916px] rounded-[21.132px] bg-sheet p-[12.732px] font-app text-sheet-text backdrop-blur-[2.95px] before:pointer-events-none before:absolute before:-inset-[0.4626px] before:rounded-[21.5946px] before:bg-(image:--gradient-sheet-stroke) before:p-[0.925px] before:content-[''] before:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]">
      <div className="flex items-center">
        <div className="flex flex-1 items-center gap-[12.114px]">
          <div className="flex size-[30.284px] shrink-0 items-center justify-center rounded-[10.599px] bg-sheet-icon">
            {/* eslint-disable-next-line @next/next/no-img-element -- иконка из макета */}
            <img src={`${ASSETS}/wallet.svg`} alt="" width={14.518} height={14.518} className="translate-[0.4px]" />
          </div>
          <div className="flex w-[99.938px] flex-col gap-[1.514px]">
            <p className="text-app-title">{name}</p>
            <p className="flex gap-[3.028px] text-app-note whitespace-nowrap opacity-90">
              <span>{balanceLabel}</span>
              <span>{balance}</span>
            </p>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- иконка из макета */}
        <img src={`${ASSETS}/chevron.svg`} alt="" width={18.175} height={18.175} className="shrink-0" />
      </div>

      <div className="flex items-center justify-center gap-[7.958px] rounded-full bg-sheet-button p-[7.958px]">
        <span className="flex size-[19.103px] items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- логотип СБП из макета */}
          <img src={`${ASSETS}/sbp.svg`} alt="" width={10.347} height={12.735} className="translate-[0.45px]" />
        </span>
        <span className="text-center text-app-button whitespace-nowrap text-on-dark">{action}</span>
      </div>
    </div>
  );
}

/** «+16% / Конверсия в пополнение…» (Figma 7530:4718): число в 24px от верха, подпись в 79px. */
function LeadMetricCard({ metric }: { metric: CaseMetric }) {
  return (
    <div className="h-bento-lead overflow-hidden rounded-card bg-card px-5 pt-6 max-sm:h-auto max-sm:pb-6">
      <p className="text-metric whitespace-nowrap text-accent italic">{metric.value}</p>
      <StatCaption value={metric.caption} className="mt-[8.02px] w-[216px] max-w-full text-card-body" />
    </div>
  );
}

/** «+4% / к Retention…» (Figma 7530:4721). */
function CenteredMetricCard({ metric }: { metric: CaseMetric }) {
  return (
    <div className="relative h-bento-stat overflow-hidden rounded-card bg-card max-sm:h-auto">
      {/* В макете число отцентровано по точке 50% − 61.5px = 74px от левого края карточки 271px */}
      <p className="absolute top-6 left-[74px] -translate-x-1/2 text-center text-metric leading-metric-steps whitespace-nowrap text-accent italic">
        {metric.value}
      </p>
      <div className="absolute inset-x-5 top-[82px] max-sm:static max-sm:mx-5 max-sm:mt-[82px] max-sm:mb-6">
        <StatCaption value={metric.caption} className="w-[224px] max-w-full text-body" />
      </div>
    </div>
  );
}

/** «3 клика / и успешное пополнение…» (Figma 7530:4724). */
function ClicksCard({ value, unit, caption }: CaseAboutPhoneGrid["clicks"]) {
  return (
    <div className="relative h-bento-stat overflow-hidden rounded-card bg-card max-sm:h-auto">
      {/*
        Цифра и слово — отдельные слои макета, оба отцентрованы по своим точкам:
        «3» — 50% − 98.5px = 37px, «клика» — 50% − 46.5px = 89px, на 10px ниже.
      */}
      <p className="absolute top-6 left-[37px] -translate-x-1/2 text-center text-metric leading-metric-steps whitespace-nowrap text-accent italic">
        {value}
      </p>
      <p className="absolute top-[34px] left-[89px] -translate-x-1/2 text-center text-metric-unit whitespace-nowrap text-accent italic">
        {unit}
      </p>
      <div className="absolute inset-x-5 top-[82px] max-sm:static max-sm:mx-5 max-sm:mt-[82px] max-sm:mb-6">
        <StatCaption value={caption} className="w-[224px] max-w-full text-body" />
      </div>
    </div>
  );
}
