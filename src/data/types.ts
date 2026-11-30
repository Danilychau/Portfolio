import type { LucideIcon } from "lucide-react";

export interface Project {
  slug: string;
  title: string;
  description: string;
  image?: string;
  tags: string[];
  url?: string;
  repoUrl?: string;
}

export interface Skill {
  name: string;
  category?: string;
}

/** Цветовой токен для страницы /styleguide. */
export interface ColorToken {
  name: string;
  /** Tailwind-класс, которым красится плашка. */
  className: string;
  /** Значение из Figma, с ним сверяется вычисленный цвет. */
  figmaValue: string;
  usage: string;
  /** false — значение не сравнивается автоматически (например, градиент). */
  compare: boolean;
}

/** Текстовый стиль для страницы /styleguide. */
export interface TextToken {
  name: string;
  className: string;
  figma: {
    font: string;
    weight: number;
    size: number;
    lineHeight: number;
    letterSpacingPercent: number;
  };
  usage: string;
  sample: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: LucideIcon;
}
