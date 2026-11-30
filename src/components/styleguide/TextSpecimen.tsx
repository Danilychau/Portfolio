"use client";

import { useEffect, useRef, useState } from "react";
import type { TextToken } from "@/data/types";

interface Measured {
  font: string;
  weight: number;
  size: number;
  lineHeight: number;
  letterSpacingPercent: number;
}

function round(n: number, digits = 2): number {
  const k = 10 ** digits;
  return Math.round(n * k) / k;
}

function measure(el: HTMLElement): Measured {
  const s = getComputedStyle(el);
  const size = parseFloat(s.fontSize);
  return {
    font: s.fontFamily.split(",")[0].replace(/['"]/g, "").trim(),
    weight: Number(s.fontWeight),
    size,
    lineHeight: parseFloat(s.lineHeight),
    letterSpacingPercent: round((parseFloat(s.letterSpacing) / size) * 100),
  };
}

function formatSpec(spec: Measured | TextToken["figma"]): string {
  return `${spec.font} ${spec.weight} · ${spec.size}/${spec.lineHeight}px · ${spec.letterSpacingPercent}%`;
}

function isSame(a: Measured, b: TextToken["figma"]): boolean {
  return (
    a.font === b.font &&
    a.weight === b.weight &&
    a.size === b.size &&
    a.lineHeight === b.lineHeight &&
    a.letterSpacingPercent === b.letterSpacingPercent
  );
}

export function TextSpecimen({ token }: { token: TextToken }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [measured, setMeasured] = useState<Measured | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    setMeasured(measure(ref.current));
  }, []);

  return (
    <div className="flex flex-col gap-3 border-b border-border py-6 md:flex-row md:items-baseline md:gap-8">
      <div className="flex shrink-0 flex-col gap-1 md:w-64">
        <span className="text-body-medium">{token.name}</span>
        <code className="text-caption text-muted">.{token.className}</code>
        <span className="text-caption text-muted">Figma: {formatSpec(token.figma)}</span>
        <span className="text-caption text-muted">
          CSS: {measured ? formatSpec(measured) : "…"}{" "}
          {measured && (isSame(measured, token.figma) ? "✓" : "≠")}
        </span>
        <span className="text-caption text-muted">{token.usage}</span>
      </div>
      <p ref={ref} className={token.className}>
        {token.sample}
      </p>
    </div>
  );
}
