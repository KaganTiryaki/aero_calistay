"use client";
import { useEffect, useRef, useState } from "react";
import { analytics, disciplines, faqs } from "@/lib/content";
import { sectionIds } from "@/lib/analytics/config";

type Summary = {
  views: number; applyClicks: number; mobile: number; desktop: number; sections: Record<string, number>;
  interactions: Record<string, number>; scrollDepths: Record<string, number>; engagement: Record<string, number>;
  timeline: { day: string; views: number; applyClicks: number }[]; periodDays: number; generatedAt: string;
};

export function AnalyticsReport() {
  const copy = analytics.report;
  const [data, setData] = useState<Summary | null>(null);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const generation = useRef(0);
  async function load(period = days) {
    const current = ++generation.current;setLoading(true);setError("");
    try {
      const response = await fetch(`/api/panel/analytics?days=${period}`, { cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 403 ? copy.forbidden : copy.unavailable);
      const body: Summary = await response.json();
      if (current === generation.current) setData(body);
    } catch (reason) { if (current === generation.current) setError(reason instanceof Error ? reason.message : copy.unavailable); }
    finally { if (current === generation.current) setLoading(false); }
  }
  useEffect(() => { void load(days);return () => { generation.current++; }; }, [days]); // eslint-disable-line react-hooks/exhaustive-deps
  const count = (n: number) => new Intl.NumberFormat("tr-TR").format(n);
  const percent = (n: number) => data?.views ? Math.min(100, n / data.views * 100) : 0;
  const ratio = (n: number) => `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(percent(n))}%`;
  function actionLabel(target: string) {
    const [kind, value] = target.split(":");const index = Number(value);
    if (kind === "faq") return `${copy.faqPrefix} · ${faqs[index]?.q ?? value}`;
    if (kind === "discipline") return `${copy.disciplinePrefix} · ${disciplines[index]?.name ?? value}`;
    if (kind === "gallery") return copy.galleryLabels[index] ?? target;
    if (kind === "nav") return `${copy.navigationPrefix} · ${copy.sectionLabels[value as keyof typeof copy.sectionLabels] ?? value}`;
    return copy.actionLabels[target as keyof typeof copy.actionLabels] ?? target;
  }
  const maximum = Math.max(1, ...(data?.timeline.map(day => day.views) ?? []));
  return <div className="ops-stack analytics-report">
    <div className="ops-page-head"><div><h1>{copy.title}</h1><p>{copy.description}</p></div><button type="button" disabled={loading} onClick={() => void load()}>{copy.refresh}</button></div>
    <div className="analytics-periods" role="group" aria-label={copy.period}>{[[1, copy.today], [7, copy.week], [30, copy.month]].map(([value, label]) => <button key={value} type="button" aria-pressed={days === value} onClick={() => { if (days !== value) { generation.current++;setDays(Number(value));setData(null); } }}>{label}</button>)}</div>
    {loading && <p role="status">{copy.loading}</p>}{error && <p className="ops-error" role="alert">{error}</p>}
    {data && <>
      <div className="analytics-kpis">{[
        { title: copy.visits, value: count(data.views), help: copy.visitHelp },
        { title: copy.clicks, value: count(data.applyClicks), help: copy.clickHelp },
        { title: copy.engaged30, value: ratio(data.engagement['30'] ?? 0), help: `${count(data.engagement['30'] ?? 0)} / ${count(data.views)}` },
        { title: copy.scroll75, value: ratio(data.scrollDepths['75'] ?? 0), help: `${count(data.scrollDepths['75'] ?? 0)} / ${count(data.views)}` },
      ].map(item => <section key={item.title} className="ops-card"><h2>{item.title}</h2><p className="analytics-total">{item.value}</p><p>{item.help}</p></section>)}</div>
      {!data.views && <p className="ops-note">{copy.empty}</p>}
      <section className="ops-card"><h2>{copy.trend}</h2><p id="analytics-trend-help">{copy.trendHelp}</p>
        <div className="analytics-chart-scroll"><svg className="analytics-chart" viewBox="0 0 720 190" role="img" aria-label={copy.trend} aria-describedby="analytics-trend-help">
          {[0, 1, 2, 3].map(i => <line key={i} x1="12" x2="708" y1={15 + i * 45} y2={15 + i * 45} stroke="#24444b" />)}
          {data.timeline.map((day, i) => { const slot = 696 / data.timeline.length;const height = day.views / maximum * 135;const date = day.day.slice(5).split('-').reverse().join('.');return <g key={day.day}>
            <title>{`${day.day} · ${copy.visits}: ${day.views} · ${copy.clicks}: ${day.applyClicks}`}</title>
            <rect x={12 + i * slot + slot * .15} y={150 - Math.max(2, height)} width={slot * .7} height={Math.max(2, height)} rx="2" fill={day.views ? '#65d8cb' : '#24444b'} />
            {(data.timeline.length <= 7 || i % 5 === 0 || i === data.timeline.length - 1) && <text x={12 + (i + .5) * slot} y="174" textAnchor="middle" fill="#a9c5c0" fontSize="10">{date}</text>}
          </g>;})}
        </svg></div>
      </section>
      <div className="ops-grid"><section className="ops-card"><h2>{copy.sections}</h2><p>{copy.sectionHelp}</p>{[...sectionIds].sort((a,b)=>(data.sections[b]??0)-(data.sections[a]??0)).map(id => <div className="analytics-bar-row" key={id}><div><span>{copy.sectionLabels[id]}</span><strong>{count(data.sections[id] ?? 0)} · {ratio(data.sections[id] ?? 0)}</strong></div><div className="analytics-bar"><span style={{width:`${percent(data.sections[id] ?? 0)}%`}} /></div></div>)}</section>
        <section className="ops-card"><h2>{copy.interactions}</h2>{Object.keys(data.interactions).length ? <ol className="analytics-actions-list">{Object.entries(data.interactions).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([target,total])=><li key={target}><span>{actionLabel(target)}</span><strong>{count(total)}</strong></li>)}</ol> : <p>{copy.noInteractions}</p>}</section></div>
      <div className="ops-grid"><section className="ops-card"><h2>{copy.scroll}</h2><p>{copy.scrollHelp}</p>{[25,50,75,100].map(step=><div className="analytics-bar-row" key={step}><div><span>%{step}</span><strong>{count(data.scrollDepths[step] ?? 0)} · {ratio(data.scrollDepths[step] ?? 0)}</strong></div><div className="analytics-bar"><span style={{width:`${percent(data.scrollDepths[step] ?? 0)}%`}} /></div></div>)}</section>
        <section className="ops-card"><h2>{copy.engaged}</h2><p>{copy.engagedHelp}</p>{[15,30,60,120].map(seconds=><div className="analytics-bar-row" key={seconds}><div><span>{seconds} {copy.seconds}</span><strong>{count(data.engagement[seconds] ?? 0)} · {ratio(data.engagement[seconds] ?? 0)}</strong></div><div className="analytics-bar"><span style={{width:`${percent(data.engagement[seconds] ?? 0)}%`}} /></div></div>)}</section></div>
      <section className="ops-card"><h2>{copy.devices}</h2><div className="ops-grid"><div><strong>{copy.mobile}</strong><p className="analytics-total">{count(data.mobile)} <small>{ratio(data.mobile)}</small></p></div><div><strong>{copy.desktop}</strong><p className="analytics-total">{count(data.desktop)} <small>{ratio(data.desktop)}</small></p></div></div><p>{copy.deviceHelp}</p></section>
      <p className="ops-note">{copy.scopeHelp} {copy.privacyHelp}</p><p className="ops-note">{copy.updated}: {new Date(data.generatedAt).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</p>
    </>}
  </div>;
}
