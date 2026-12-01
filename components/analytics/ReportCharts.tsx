import { analytics } from "@/lib/content";
import type { DailyMetrics } from "@/lib/analytics/report";

export type ChartMetric = "views" | "applyClicks" | "engaged30" | "scroll75" | "interactions";
export function DailyChart({ timeline, metric }: { timeline: DailyMetrics[]; metric: ChartMetric }) {
  const copy = analytics.report.detail;
  const maximum = Math.max(1, ...timeline.map(day => day[metric]));
  return <div className="analytics-chart-scroll"><svg className="analytics-chart" viewBox="0 0 760 220" role="img" aria-label={`${copy.chartTitle}: ${copy.chartMetrics[metric]}`}>
    {[0, 1, 2, 3].map(i => <g key={i}><line x1="46" x2="744" y1={20 + i * 50} y2={20 + i * 50} stroke="#24444b" /><text x="36" y={24 + i * 50} textAnchor="end" fill="#a9c5c0" fontSize="11">{Math.round(maximum * (3 - i) / 3).toLocaleString("tr-TR")}</text></g>)}
    {timeline.map((day, i) => {
      const slot = 698 / timeline.length, height = day[metric] / maximum * 150;
      return <g key={day.day}><title>{`${day.day}: ${day[metric]} · ${copy.chartMetrics[metric]}`}</title>
        <rect x={46 + i * slot + slot * .16} y={170 - Math.max(1, height)} width={slot * .68} height={Math.max(1, height)} rx="3" fill={day[metric] ? "#65d8cb" : "#24444b"} />
        {(timeline.length <= 14 || i % 5 === 0 || i === timeline.length - 1) && <text x={46 + (i + .5) * slot} y="194" textAnchor="middle" fill="#a9c5c0" fontSize="11">{day.day.slice(5).split("-").reverse().join(".")}</text>}
      </g>;
    })}
  </svg></div>;
}

export function HourlyChart({ hours }: { hours: { hour: number; views: number }[] }) {
  const maximum = Math.max(1, ...hours.map(h => h.views));
  return <div className="analytics-chart-scroll"><svg className="analytics-chart" viewBox="0 0 760 155" role="img" aria-label={analytics.report.detail.hourlyTitle}>
    {hours.map(({ hour, views }, i) => { const h = views / maximum * 95;return <g key={hour}>
      <title>{`${String(hour).padStart(2, "0")}:00 · ${views} ${analytics.report.visits}`}</title>
      <rect x={10 + i * 31} y={110 - Math.max(1, h)} width="21" height={Math.max(1, h)} rx="3" fill={views ? "#43cbf1" : "#24444b"} />
      <text x={20 + i * 31} y="135" textAnchor="middle" fill="#a9c5c0" fontSize="10">{String(hour).padStart(2, "0")}</text>
      {!!views && <text x={20 + i * 31} y={102 - h} textAnchor="middle" fill="#b2ffed" fontSize="10">{views}</text>}
    </g>;})}
  </svg></div>;
}
