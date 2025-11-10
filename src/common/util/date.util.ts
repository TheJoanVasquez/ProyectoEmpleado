// src/common/util/date.util.ts
export const DateUtil = {
  toISOString(date: Date | string | null | undefined): string | null {
    if (!date) return null;
    try {
      return new Date(date).toISOString();
    } catch {
      return null;
    }
  },

  nowISO(): string {
    return new Date().toISOString();
  },

  toReadable(date: Date | string): string {
    const d = new Date(date);
    const pad = (n: number) => (n < 10 ? '0' + n : n);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
      d.getHours(),
    )}:${pad(d.getMinutes())}`;
  },

  addDays(date: Date | string, days: number): Date {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  },

  diffInDays(start: Date | string, end: Date | string): number {
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();
    return Math.floor((e - s) / (1000 * 60 * 60 * 24));
  },
};
