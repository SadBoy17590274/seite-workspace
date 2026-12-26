const LOCALE = "de-DE";

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(a: Date, b: Date): boolean {
  return toDateKey(a) === toDateKey(b);
}

export function capitalize(value: string): string {
  return value.charAt(0).toLocaleUpperCase(LOCALE) + value.slice(1);
}

export function formatWeekdayLong(date: Date): string {
  return capitalize(
    new Intl.DateTimeFormat(LOCALE, { weekday: "long" }).format(date),
  );
}

export function formatDateLong(date: Date, withYear = false): string {
  return capitalize(
    new Intl.DateTimeFormat(LOCALE, {
      weekday: "long",
      day: "numeric",
      month: "long",
      ...(withYear ? { year: "numeric" } : {}),
    }).format(date),
  );
}

export function formatMonthYear(date: Date): string {
  return capitalize(
    new Intl.DateTimeFormat(LOCALE, {
      month: "long",
      year: "numeric",
    }).format(date),
  );
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: "2-digit",
    month: "short",
  })
    .format(date)
    .replace(".", "");
}

export function formatNoteDate(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const diff = startOfDay(now).getTime() - startOfDay(date).getTime();
  const days = Math.round(diff / 86_400_000);

  if (days === 0) {
    return `Heute, ${new Intl.DateTimeFormat(LOCALE, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)}`;
  }
  if (days === 1) return "Gestern";
  if (days > 1 && days < 7) {
    return capitalize(
      new Intl.DateTimeFormat(LOCALE, { weekday: "long" }).format(date),
    );
  }
  return new Intl.DateTimeFormat(LOCALE, {
    day: "2-digit",
    month: "short",
    ...(date.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}),
  }).format(date);
}

export function formatTaskDue(dateKey: string, now = new Date()): string {
  const date = fromDateKey(dateKey);
  const diff = Math.round(
    (startOfDay(date).getTime() - startOfDay(now).getTime()) / 86_400_000,
  );
  if (diff === 0) return "Heute";
  if (diff === 1) return "Morgen";
  if (diff === -1) return "Gestern";
  return formatShortDate(date);
}

export function getMonthGrid(year: number, monthIndex: number): Date[] {
  const first = new Date(year, monthIndex, 1);
  const mondayOffset = (first.getDay() + 6) % 7;
  const start = addDays(first, -mondayOffset);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function getGreeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 11) return "Guten Morgen.";
  if (hour < 18) return "Hallo.";
  return "Guten Abend.";
}

export const WEEKDAYS_SHORT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
