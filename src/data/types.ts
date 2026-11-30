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

export interface SocialLink {
  label: string;
  href: string;
  icon: LucideIcon;
}
