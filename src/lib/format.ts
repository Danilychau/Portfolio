import type { CaseDate, MonthYear } from "@/data/types";

const MONTHS_NOMINATIVE = [
  "январь",
  "февраль",
  "март",
  "апрель",
  "май",
  "июнь",
  "июль",
  "август",
  "сентябрь",
  "октябрь",
  "ноябрь",
  "декабрь",
] as const;

/** { year: 2026, month: 11 } → «ноябрь, 2026» */
export function formatMonthYear({ year, month }: MonthYear): string {
  return `${MONTHS_NOMINATIVE[month - 1]}, ${year}`;
}

/** { year: 2026, month: 11 } → «2026-11» для атрибута datetime */
export function toDateTimeAttr({ year, month }: MonthYear): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** Дата кейса: { year: 2026, month: 9 } → «Сентябрь, 2026», "present" → «Сейчас». */
export function formatCaseDate(date: CaseDate): string {
  if (date === "present") return "Сейчас";
  const text = formatMonthYear(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
