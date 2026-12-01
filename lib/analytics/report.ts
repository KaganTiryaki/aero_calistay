export type DeviceFilter = "all" | "mobile" | "desktop";
export type AnalyticsTotals = {
  views: number; applyClicks: number; mobile: number; desktop: number;
  sections: Record<string, number>; interactions: Record<string, number>;
  scrollDepths: Record<string, number>; engagement: Record<string, number>;
};
export type DailyMetrics = {
  day: string; views: number; applyClicks: number; engaged30: number; scroll75: number;
  interactions: number; mobile: number; desktop: number;
};
export type DetailedReport = AnalyticsTotals & {
  previous: AnalyticsTotals | null; timeline: DailyMetrics[];
  deviceBreakdown: { device: "mobile" | "desktop"; views: number; applyClicks: number; engaged30: number; scroll75: number; interactions: number }[];
  hourly: { hour: number; views: number }[];
  range: { start: string; end: string }; previousRange: { start: string; end: string } | null;
  availableSince: string | null; periodDays: number; device: DeviceFilter; generatedAt: string;
};

export const rate = (value: number, total: number) => total > 0 ? value / total * 100 : 0;
export const changePercent = (current: number, previous: number | null) => previous !== null && previous > 0 ? (current - previous) / previous * 100 : null;
export function durationBands(views: number, engagement: Record<string, number>): number[] {
  const cumulative = [views, ...[15, 30, 60, 120].map(step => engagement[step] ?? 0)];
  for (let i = cumulative.length - 1; i > 0; i--) cumulative[i] = Math.min(views, Math.max(0, cumulative[i], cumulative[i + 1] ?? 0));
  return cumulative.map((n, i) => i === cumulative.length - 1 ? n : n - cumulative[i + 1]);
}

export function toCsv(rows: (string | number)[][]): string {
  return "\uFEFF" + rows.map(row => row.map(value => {
    const text = String(value);
    const safe = typeof value === "string" && /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
  }).join(",")).join("\r\n");
}
