import { format, parseISO } from "date-fns";

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Money with its currency: `US$ 48,500`. */
export function money(value: number): string {
  const sign = value < 0 ? "-" : "";
  return `${sign}US$ ${whole.format(Math.abs(value))}`;
}

/** Short money for large dashboard figures: `US$ 1.2M`, `US$ 575K`, `US$ 950`. */
export function shortMoney(value: number): string {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const short = (n: number, unit: string) => {
    const rounded = Math.round(n * 10) / 10;
    return `${sign}US$ ${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}${unit}`;
  };
  if (abs >= 999_950) return short(abs / 1_000_000, "M");
  if (abs >= 10_000) return `${sign}US$ ${Math.round(abs / 1000)}K`;
  if (abs >= 1_000) return short(abs / 1000, "K");
  return money(value);
}

/** A plain whole number with thousands separators. */
export function number(value: number): string {
  return whole.format(value);
}

/** Parses a `YYYY-MM-DD` date or `YYYY-MM-DDTHH:MM:SS` date-time as local time. */
export function parseLocal(value: string): Date {
  return parseISO(value);
}

/** `12 Mar 2026` */
export function formatDate(value: string | null | undefined): string {
  return value ? format(parseLocal(value), "d MMM yyyy") : "";
}

/** `12 Mar 2026, 14:30` */
export function formatDateTime(value: string | null | undefined): string {
  return value ? format(parseLocal(value), "d MMM yyyy, HH:mm") : "";
}

/** `Friday 27 November 2026` */
export function formatLongDate(value: string): string {
  return format(parseLocal(value), "EEEE d MMMM yyyy");
}

/** `12 Mar` for short lists. */
export function formatDayMonth(value: string): string {
  return format(parseLocal(value), "d MMM");
}

/** `Nov` from `2026-11` */
export function monthLabel(month: string): string {
  return format(parseLocal(`${month}-01`), "MMM");
}

/** `November 2026` from `2026-11` */
export function monthLongLabel(month: string): string {
  return format(parseLocal(`${month}-01`), "MMMM yyyy");
}

/** The value for a datetime-local input: `2026-11-27T14:30`. */
export function toDateTimeInput(value: Date | string): string {
  const date = typeof value === "string" ? parseLocal(value) : value;
  return format(date, "yyyy-MM-dd'T'HH:mm");
}

/** "1 deal", "3 deals" */
export function plural(count: number, one: string, many = `${one}s`): string {
  return `${number(count)} ${count === 1 ? one : many}`;
}
