"use client";

import { useEffect, useRef, useState } from "react";
import type { ColorToken } from "@/data/types";

function toHex(n: number): string {
  return Math.round(n).toString(16).padStart(2, "0").toUpperCase();
}

/** "rgb(17, 17, 17)" / "rgba(231, 231, 231, 0.7)" → "#111111" / "#E7E7E7 / 70%" */
function formatColor(value: string): string {
  const parts = value.match(/[\d.]+/g)?.map(Number);
  if (!parts || parts.length < 3) return value;
  const [r, g, b, a = 1] = parts;
  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  return a < 1 ? `${hex} / ${Math.round(a * 100)}%` : hex;
}

export function ColorSwatch({ token }: { token: ColorToken }) {
  const ref = useRef<HTMLDivElement>(null);
  const [computed, setComputed] = useState<string | null>(null);

  useEffect(() => {
    if (!token.compare || !ref.current) return;
    setComputed(formatColor(getComputedStyle(ref.current).backgroundColor));
  }, [token.compare]);

  const matches = computed === null || computed === token.figmaValue;

  return (
    <figure className="flex flex-col gap-3">
      <div
        ref={ref}
        className={`aspect-square w-full rounded-xl border border-border ${token.className}`}
      />
      <figcaption className="flex flex-col gap-1">
        <span className="text-body-medium">{token.name}</span>
        <span className="text-caption text-muted">Figma: {token.figmaValue}</span>
        {token.compare && (
          <span className="text-caption text-muted">
            CSS: {computed ?? "…"} {computed !== null && (matches ? "✓" : "≠")}
          </span>
        )}
        <span className="text-caption text-muted">{token.usage}</span>
      </figcaption>
    </figure>
  );
}
