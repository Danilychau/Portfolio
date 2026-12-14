import type { ColorToken, TextToken } from "./types";

// Значения из макета Figma (Portfolio, фрейм «-»). Используются только на /styleguide для сверки.

export const colorTokens: ColorToken[] = [
  {
    name: "background",
    className: "bg-background",
    figmaValue: "#FFFFFF",
    usage: "Фон страницы, текст на кнопке «CV»",
    compare: true,
  },
  {
    name: "foreground",
    className: "bg-foreground",
    figmaValue: "#111111",
    usage: "Основной текст",
    compare: true,
  },
  {
    name: "muted",
    className: "bg-muted",
    figmaValue: "#8B8B8B",
    usage: "Второстепенный текст: даты, роли, описания",
    compare: true,
  },
  {
    name: "surface",
    className: "bg-surface",
    figmaValue: "#F6F6F6",
    usage: "Фон тегов",
    compare: true,
  },
  {
    name: "border",
    className: "bg-border",
    figmaValue: "#E7E7E7 / 70%",
    usage: "Обводка превью и блока «Кейсы»",
    compare: true,
  },
  {
    name: "gradient-edge-fade",
    className: "bg-(image:--gradient-edge-fade)",
    figmaValue: "radial #000000 61% → 0%",
    usage: "Градиентная обводка у img, Tittle, bg",
    compare: false,
  },
  // Внутренняя страница кейса (Figma 7499:2999)
  {
    name: "accent",
    className: "bg-accent",
    figmaValue: "#765CFF",
    usage: "Цифры-метрики «+12%», «500+»",
    compare: true,
  },
  {
    name: "divider",
    className: "bg-divider",
    figmaValue: "#EDEDED",
    usage: "Линии 0.5px между строками «Роль / Команда» и в таблице",
    compare: true,
  },
  {
    name: "rule",
    className: "bg-rule",
    figmaValue: "#F4F4F4",
    usage: "Линия у заголовка блока, линия над «Контактами»",
    compare: true,
  },
  {
    name: "indicator",
    className: "bg-indicator",
    figmaValue: "#D9D9D9",
    usage: "Неактивные точки карусели",
    compare: true,
  },
  {
    name: "gradient-indicator",
    className: "bg-(image:--gradient-indicator)",
    figmaValue: "linear #A8D4FF → #765CFF → #FFF5A8",
    usage: "Активная точка карусели",
    compare: false,
  },
];

const ls = -0.5;

export const textTokens: TextToken[] = [
  {
    name: "display",
    className: "text-display",
    figma: { font: "Inter", weight: 500, size: 20, lineHeight: 28, letterSpacingPercent: ls },
    usage: "«3+» — опыт",
    sample: "3+",
  },
  {
    name: "body",
    className: "text-body",
    figma: { font: "Inter", weight: 400, size: 14, lineHeight: 20, letterSpacingPercent: ls },
    usage: "Основной текст, описания кейсов",
    sample: "Проектирую своё мобильное приложение и помогаю командам",
  },
  {
    name: "body-medium",
    className: "text-body-medium",
    figma: { font: "Inter", weight: 500, size: 14, lineHeight: 20, letterSpacingPercent: ls },
    usage: "Имя, названия кейсов, выделения в тексте",
    sample: "Никита Данилычев",
  },
  {
    name: "body-semibold",
    className: "text-body-semibold",
    figma: { font: "Inter", weight: 600, size: 14, lineHeight: 20, letterSpacingPercent: ls },
    usage: "Метрики в тексте",
    sample: "+12% к конверсии в успешную идентификацию",
  },
  {
    name: "button",
    className: "text-button",
    figma: { font: "Inter", weight: 700, size: 14, lineHeight: 20, letterSpacingPercent: ls },
    usage: "Кнопка «CV»",
    sample: "CV",
  },
  {
    name: "label",
    className: "text-label",
    figma: { font: "Inter", weight: 400, size: 13, lineHeight: 20, letterSpacingPercent: ls },
    usage: "Заголовок секции «Кейсы»",
    sample: "Кейсы ↓",
  },
  {
    name: "caption",
    className: "text-caption",
    figma: { font: "Inter", weight: 400, size: 12, lineHeight: 16, letterSpacingPercent: ls },
    usage: "Даты, роли, теги",
    sample: "Senior Product Designer · Сентябрь, 2026",
  },
  {
    name: "caption-medium",
    className: "text-caption-medium",
    figma: { font: "Inter", weight: 500, size: 12, lineHeight: 16, letterSpacingPercent: ls },
    usage: "Город и время (в макете line-height 20, по решению — 16)",
    sample: "Москва, 20:12 (UTC+3)",
  },
  // Внутренняя страница кейса (Figma 7499:2999)
  {
    name: "title",
    className: "text-title",
    figma: { font: "Inter", weight: 500, size: 15, lineHeight: 22, letterSpacingPercent: ls },
    usage: "Название кейса, заголовки «Контекст», «Проблема»",
    sample: "idpay. Онбординг и идентификация",
  },
  {
    name: "title-semibold",
    className: "text-title-semibold",
    figma: { font: "Inter", weight: 600, size: 15, lineHeight: 22, letterSpacingPercent: ls },
    usage: "Заголовки «Задача», «Исследование», «Решение»",
    sample: "Исследование",
  },
  {
    name: "nav",
    className: "text-nav",
    figma: { font: "Inter", weight: 500, size: 13, lineHeight: 16, letterSpacingPercent: ls },
    usage: "Пункты бокового меню (в макете -0.4%, по решению — -0.5%)",
    sample: "Исследование",
  },
  {
    name: "metric",
    className: "text-metric italic",
    figma: { font: "Inter", weight: 500, size: 52, lineHeight: 46.98, letterSpacingPercent: -4 },
    usage: "Цифры-метрики (Medium Italic, цвет accent)",
    sample: "+12%",
  },
];
