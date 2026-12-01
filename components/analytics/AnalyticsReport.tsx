"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { analytics, disciplines, faqs } from "@/lib/content";
import { actionTargets, sectionIds } from "@/lib/analytics/config";
import { changePercent, durationBands, rate, toCsv, type DetailedReport, type DeviceFilter } from "@/lib/analytics/report";
import { DailyChart, HourlyChart, type ChartMetric } from "./ReportCharts";

const copy = analytics.report, detail = copy.detail;
type ReportTab = keyof typeof detail.tabs;
const count = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
const ratio = (n: number, total: number) => `${count(rate(n, total))}%`;
const date = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "short" });
const sum = (items: Record<string, number>) => Object.values(items).reduce((a, b) => a + b, 0);
function actionLabel(target: string) {
  const [kind, value] = target.split(":"), index = Number(value);
  if (kind === "faq") return `${copy.faqPrefix} · ${faqs[index]?.q ?? value}`;
  if (kind === "discipline") return `${copy.disciplinePrefix} · ${disciplines[index]?.name ?? value}`;
  if (kind === "gallery") return copy.galleryLabels[index] ?? target;
  if (kind === "nav") return `${copy.navigationPrefix} · ${copy.sectionLabels[value as keyof typeof copy.sectionLabels] ?? value}`;
  return copy.actionLabels[target as keyof typeof copy.actionLabels] ?? target;
}
function MetricBar({ label, value, total }: { label: string; value: number; total: number }) {
  return <div className="analytics-bar-row"><div><span>{label}</span><strong>{count(value)} · {ratio(value, total)}</strong></div><div className="analytics-bar"><span style={{ width: `${Math.min(100, rate(value, total))}%` }} /></div></div>;
}
function Change({ value, previous }: { value: number; previous: number | null }) {
  const change = changePercent(value, previous);
  return <p className="analytics-change"><span>{detail.previousValue}: {previous === null ? "—" : count(previous)}</span><strong>{change === null ? "—" : `${change > 0 ? "+" : ""}${count(change)}%`}</strong></p>;
}

export function AnalyticsReport() {
  const [data, setData] = useState<DetailedReport | null>(null);
  const [days, setDays] = useState(7), [device, setDevice] = useState<DeviceFilter>("all");
  const [tab, setTab] = useState<ReportTab>("overview"), [metric, setMetric] = useState<ChartMetric>("views");
  const [search, setSearch] = useState(""), [category, setCategory] = useState("all"), [sort, setSort] = useState("count"), [showZero, setShowZero] = useState(false);
  const [loading, setLoading] = useState(true), [error, setError] = useState("");
  const generation = useRef(0), controller = useRef<AbortController | null>(null);
  const load = useCallback(async () => {
    const current = ++generation.current;controller.current?.abort();
    const abort = new AbortController();controller.current = abort;setLoading(true);setError("");
    try {
      const response = await fetch(`/api/panel/analytics?days=${days}&device=${device}`, { cache: "no-store", signal: abort.signal });
      if (!response.ok) throw new Error(response.status === 403 ? copy.forbidden : copy.unavailable);
      const body: DetailedReport = await response.json();
      if (current === generation.current && !abort.signal.aborted) setData(body);
    } catch (reason) { if (current === generation.current && !abort.signal.aborted) setError(reason instanceof Error ? reason.message : copy.unavailable); }
    finally { if (current === generation.current && !abort.signal.aborted) setLoading(false); }
  }, [days, device]);
  useEffect(() => { void load();const request = controller.current;return () => request?.abort(); }, [load]);
  const reset = () => { generation.current++;setData(null); };
  const actions = actionTargets.map(target => ({ target, label: actionLabel(target), category: target.includes(":") ? target.split(":")[0] : "link", total: data?.interactions[target] ?? 0 }))
    .filter(item => (showZero || item.total > 0) && (category === "all" || item.category === category) && item.label.toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr")))
    .sort((a, b) => sort === "name" ? a.label.localeCompare(b.label, "tr") : b.total - a.total || a.label.localeCompare(b.label, "tr"));

  function download() {
    if (!data) return;
    const groups = detail.csvGroups, rows: (string | number)[][] = [[...detail.csvHeaders], [detail.exporting, detail.csvScope, `${data.range.start} / ${data.range.end}`, "", ""], [detail.deviceFilter, device === "all" ? detail.allDevices : copy[device], "", "", ""]];
    const add = (group: string, label: string, value: number, total: number | null, day = "") => rows.push([group, label, day, value, total === null ? "" : rate(value, total)]);
    add(groups.summary, copy.visits, data.views, data.views);add(groups.summary, copy.clicks, data.applyClicks, data.views);
    add(groups.summary, detail.totalActions, sum(data.interactions), null);
    rows.push([detail.category, category === "all" ? detail.allCategories : detail.categories[category as keyof typeof detail.categories], "", "", ""], [detail.search, search, "", "", ""]);
    for (const d of data.timeline) for (const key of Object.keys(detail.chartMetrics) as ChartMetric[]) add(groups.daily, detail.chartMetrics[key], d[key], key === "interactions" ? null : d.views, d.day);
    for (const id of sectionIds) add(groups.section, copy.sectionLabels[id], data.sections[id] ?? 0, data.views);
    for (const item of actions) add(groups.action, item.label, item.total, data.views);
    for (const step of [25, 50, 75, 100]) add(groups.scroll, `%${step}`, data.scrollDepths[step] ?? 0, data.views);
    for (const step of [15, 30, 60, 120]) add(groups.reading, `${step} ${copy.seconds}`, data.engagement[step] ?? 0, data.views);
    durationBands(data.views, data.engagement).forEach((n, i) => add(groups.band, detail.durationLabels[i], n, data.views));
    for (const d of data.deviceBreakdown.filter(d => device === "all" || d.device === device)) {
      add(groups.device, `${copy[d.device]} · ${copy.visits}`, d.views, data.views);
      for (const key of ["applyClicks", "engaged30", "scroll75", "interactions"] as const) add(groups.device, `${copy[d.device]} · ${detail.chartMetrics[key]}`, d[key], key === "interactions" ? null : d.views);
    }
    const hourlyTotal = data.hourly.reduce((n, h) => n + h.views, 0);
    for (const h of data.hourly) add(groups.hourly, `${String(h.hour).padStart(2, "0")}:00`, h.views, hourlyTotal, data.range.end);
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");link.href = url;link.download = `aero-analiz-${data.range.start}-${data.range.end}-${data.device}.csv`;link.click();setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const previous = data?.previous;
  const strongestDay = data?.timeline.reduce((best, day) => day.views > best.views ? day : best, data.timeline[0]);
  const topSection = data ? sectionIds.filter(id => id !== "anasayfa").sort((a, b) => (data.sections[b] ?? 0) - (data.sections[a] ?? 0))[0] : null;
  const topAction = data ? Object.entries(data.interactions).sort((a, b) => b[1] - a[1])[0] : null;
  return <div className="ops-stack analytics-report">
    <div className="ops-page-head"><div><span className="analytics-eyebrow">{detail.eyebrow}</span><h1>{copy.title}</h1><p>{copy.description}</p></div><div className="ops-actions"><button type="button" disabled={!data || loading} onClick={download}>{detail.export}</button><button type="button" disabled={loading} onClick={() => void load()}>{copy.refresh}</button></div></div>
    <section className="ops-card analytics-filter-bar"><div><span className="analytics-filter-label">{copy.period}</span><div className="analytics-periods" role="group" aria-label={copy.period}>{[[1, copy.today], [7, copy.week], [14, detail.fortnight], [30, copy.month]].map(([value, label]) => <button key={value} type="button" aria-pressed={days === value} onClick={() => { if (days !== value) { reset();setDays(Number(value)); } }}>{label}</button>)}</div></div>
      <label>{detail.deviceFilter}<select value={device} onChange={e => { reset();setDevice(e.target.value as DeviceFilter); }}><option value="all">{detail.allDevices}</option><option value="mobile">{copy.mobile}</option><option value="desktop">{copy.desktop}</option></select></label>
      {data && <p className="analytics-range"><strong>{date(data.range.start)} — {date(data.range.end)}</strong><span>{data.previousRange ? `${detail.comparison}: ${date(data.previousRange.start)} — ${date(data.previousRange.end)}` : detail.retentionComparison}</span></p>}
    </section>
    <div className="analytics-tabs" role="group" aria-label={copy.title}>{(Object.keys(detail.tabs) as ReportTab[]).map(key => <button type="button" aria-pressed={tab === key} key={key} onClick={() => setTab(key)}>{detail.tabs[key]}</button>)}</div>
    <div aria-live="polite">{loading && <p role="status">{copy.loading}</p>}{error && <p className="ops-error" role="alert">{error}</p>}</div>
    {data && <>
      {!data.views && <p className="ops-note">{copy.empty}</p>}
      {tab === "overview" && <>
        <div className="analytics-kpis analytics-kpis-detailed">{[
          { title: copy.visits, value: count(data.views), help: copy.visitHelp, n: data.views, before: previous?.views ?? null },
          { title: copy.clicks, value: count(data.applyClicks), help: `${detail.applyRate}: ${ratio(data.applyClicks, data.views)}`, n: data.applyClicks, before: previous?.applyClicks ?? null },
          { title: copy.engaged30, value: ratio(data.engagement[30] ?? 0, data.views), help: `${count(data.engagement[30] ?? 0)} / ${count(data.views)}`, n: data.engagement[30] ?? 0, before: previous ? previous.engagement[30] ?? 0 : null },
          { title: copy.scroll75, value: ratio(data.scrollDepths[75] ?? 0, data.views), help: `${count(data.scrollDepths[75] ?? 0)} / ${count(data.views)}`, n: data.scrollDepths[75] ?? 0, before: previous ? previous.scrollDepths[75] ?? 0 : null },
          { title: detail.totalActions, value: count(sum(data.interactions)), help: detail.totalActionsHelp, n: sum(data.interactions), before: previous ? sum(previous.interactions) : null },
          { title: detail.dailyAverage, value: count(data.views / data.periodDays), help: detail.dailyAverageHelp, n: data.views / data.periodDays, before: previous ? previous.views / data.periodDays : null },
        ].map(item => <section key={item.title} className="ops-card analytics-kpi"><h2>{item.title}</h2><p className="analytics-total">{item.value}</p><p>{item.help}</p><Change value={item.n} previous={item.before} /></section>)}</div>
        <p className="ops-note">{detail.changes}: {detail.comparisonHelp} {!previous ? detail.retentionComparison : previous.views === 0 ? detail.noBaseline : ""}</p>
        <section className="ops-card"><div className="analytics-section-head"><div><h2>{detail.chartTitle}</h2><p>{detail.chartHelp}</p></div><label>{detail.chartMetric}<select value={metric} onChange={e => setMetric(e.target.value as ChartMetric)}>{Object.entries(detail.chartMetrics).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label></div><DailyChart timeline={data.timeline} metric={metric} /></section>
        <section className="ops-card"><h2>{detail.highlights}</h2><p>{detail.highlightsHelp}</p><div className="analytics-highlights">
          <div><span>{detail.topSection}</span><strong>{topSection && data.sections[topSection] ? copy.sectionLabels[topSection] : detail.noData}</strong><small>{topSection ? `${count(data.sections[topSection] ?? 0)} · ${ratio(data.sections[topSection] ?? 0, data.views)}` : "—"}</small></div>
          <div><span>{detail.topAction}</span><strong>{topAction ? actionLabel(topAction[0]) : detail.noData}</strong><small>{topAction ? count(topAction[1]) : "—"}</small></div>
          <div><span>{detail.bestDay}</span><strong>{strongestDay?.views ? date(strongestDay.day) : detail.noData}</strong><small>{strongestDay ? count(strongestDay.views) : "—"}</small></div>
        </div></section>
        <section className="ops-card"><h2>{detail.hourlyTitle}</h2><p>{detail.hourlyHelp}</p><HourlyChart hours={data.hourly} /></section>
      </>}
      {tab === "content" && <>
        <section className="ops-card"><h2>{copy.sections}</h2><p>{copy.sectionHelp} {detail.sectionTableHelp}</p><div className="analytics-table-wrap"><table><thead><tr><th scope="col">{copy.section}</th><th scope="col">{copy.viewed}</th><th scope="col">{detail.reach}</th><th scope="col">{detail.navClicks}</th></tr></thead><tbody>{[...sectionIds].sort((a, b) => (data.sections[b] ?? 0) - (data.sections[a] ?? 0)).map(id => <tr key={id}><th scope="row">{copy.sectionLabels[id]}</th><td>{count(data.sections[id] ?? 0)}</td><td><span className="analytics-inline-bar"><span style={{ width: `${Math.min(100, rate(data.sections[id] ?? 0, data.views))}%` }} /></span>{ratio(data.sections[id] ?? 0, data.views)}</td><td>{count(data.interactions[`nav:${id}`] ?? 0)}</td></tr>)}</tbody></table></div></section>
        <section className="ops-card"><h2>{detail.actionTitle}</h2><p>{detail.actionHelp}</p><div className="analytics-action-filters">
          <label>{detail.search}<input type="search" value={search} placeholder={detail.searchPlaceholder} onChange={e => setSearch(e.target.value)} /></label>
          <label>{detail.category}<select value={category} onChange={e => setCategory(e.target.value)}><option value="all">{detail.allCategories}</option>{Object.entries(detail.categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          <label>{detail.sort}<select value={sort} onChange={e => setSort(e.target.value)}><option value="count">{detail.sortCount}</option><option value="name">{detail.sortName}</option></select></label>
        </div><label className="analytics-checkbox"><input type="checkbox" checked={showZero} onChange={e => setShowZero(e.target.checked)} />{detail.showZero}</label>
          <p className="analytics-filter-label">{count(actions.length)} {detail.targetsShown}</p>
          <div className="analytics-table-wrap"><table><thead><tr><th scope="col">{detail.target}</th><th scope="col">{detail.category}</th><th scope="col">{detail.count}</th><th scope="col">{copy.ratio}</th></tr></thead><tbody>{actions.map(item => <tr key={item.target}><th scope="row">{item.label}</th><td>{detail.categories[item.category as keyof typeof detail.categories]}</td><td>{count(item.total)}</td><td>{ratio(item.total, data.views)}</td></tr>)}</tbody></table></div>{!actions.length && <p>{detail.noMatch}</p>}
        </section>
      </>}
      {tab === "reading" && <>
        <div className="ops-grid"><section className="ops-card"><h2>{copy.scroll}</h2><p>{copy.scrollHelp}</p>{[25, 50, 75, 100].map(step => <MetricBar key={step} label={`%${step}`} value={data.scrollDepths[step] ?? 0} total={data.views} />)}<div className="analytics-table-wrap"><table><thead><tr><th scope="col">{copy.scroll}</th><th scope="col">{detail.scrollDrop}</th></tr></thead><tbody>{[25, 50, 75, 100].map((step, i, steps) => <tr key={step}><th scope="row">{i ? `%${steps[i - 1]}` : copy.visits} → %{step}</th><td>{count(Math.max(0, (i ? data.scrollDepths[steps[i - 1]] ?? 0 : data.views) - (data.scrollDepths[step] ?? 0)))}</td></tr>)}</tbody></table></div><p>{detail.scrollDropHelp}</p></section>
          <section className="ops-card"><h2>{copy.engaged}</h2><p>{copy.engagedHelp}</p>{[15, 30, 60, 120].map(step => <MetricBar key={step} label={`${step} ${copy.seconds}`} value={data.engagement[step] ?? 0} total={data.views} />)}</section></div>
        <section className="ops-card"><h2>{detail.readingDistribution}</h2><p>{detail.distributionHelp}</p><div className="analytics-duration-stack" aria-hidden="true">{durationBands(data.views, data.engagement).map((n, i) => <span key={i} className={`analytics-band-${i}`} style={{ width: `${rate(n, data.views)}%` }} />)}</div><div className="analytics-duration-legend">{durationBands(data.views, data.engagement).map((n, i) => <div key={i}><span className={`analytics-band-dot analytics-band-${i}`} /><span>{detail.durationLabels[i]}</span><strong>{count(n)} · {ratio(n, data.views)}</strong></div>)}</div></section>
        <section className="ops-card"><h2>{detail.devicesTitle}</h2><p>{copy.deviceHelp} {detail.devicesHelp}</p><div className="analytics-table-wrap"><table><thead><tr><th scope="col">{detail.deviceFilter}</th><th scope="col">{copy.visits}</th><th scope="col">{detail.applyRate}</th><th scope="col">{detail.readRate}</th><th scope="col">{detail.deepRate}</th><th scope="col">{detail.totalActions}</th></tr></thead><tbody>{data.deviceBreakdown.filter(d => device === "all" || d.device === device).map(d => <tr key={d.device}><th scope="row">{copy[d.device]}</th><td>{count(d.views)}</td><td>{count(d.applyClicks)} · {ratio(d.applyClicks, d.views)}</td><td>{count(d.engaged30)} · {ratio(d.engaged30, d.views)}</td><td>{count(d.scroll75)} · {ratio(d.scroll75, d.views)}</td><td>{count(d.interactions)}</td></tr>)}</tbody></table></div><p>{copy.clickHelp}</p></section>
      </>}
      {tab === "daily" && <section className="ops-card"><h2>{detail.tabs.daily}</h2><p>{detail.dailyHelp}</p><div className="analytics-table-wrap"><table><thead><tr><th scope="col">{detail.date}</th><th scope="col">{detail.day}</th><th scope="col">{copy.visits}</th><th scope="col">{detail.chartMetrics.applyClicks}</th><th scope="col">{detail.chartMetrics.engaged30}</th><th scope="col">{detail.chartMetrics.scroll75}</th><th scope="col">{detail.chartMetrics.interactions}</th><th scope="col">{copy.mobile}</th><th scope="col">{copy.desktop}</th></tr></thead><tbody>{[...data.timeline].reverse().map(d => <tr key={d.day}><th scope="row">{date(d.day)}</th><td>{new Date(`${d.day}T12:00:00Z`).toLocaleDateString("tr-TR", { weekday: "short", timeZone: "Europe/Istanbul" })}</td><td>{count(d.views)}</td><td>{count(d.applyClicks)} · {ratio(d.applyClicks, d.views)}</td><td>{count(d.engaged30)} · {ratio(d.engaged30, d.views)}</td><td>{count(d.scroll75)} · {ratio(d.scroll75, d.views)}</td><td>{count(d.interactions)}</td><td>{count(d.mobile)}</td><td>{count(d.desktop)}</td></tr>)}</tbody><tfoot><tr><th scope="row" colSpan={2}>{detail.totals}</th><td>{count(data.views)}</td><td>{count(data.applyClicks)}</td><td>{count(data.engagement[30] ?? 0)}</td><td>{count(data.scrollDepths[75] ?? 0)}</td><td>{count(sum(data.interactions))}</td><td>{count(data.mobile)}</td><td>{count(data.desktop)}</td></tr></tfoot></table></div></section>}
      <section className="analytics-methodology"><p>{detail.rateHelp}</p><p>{copy.scopeHelp} {copy.privacyHelp}</p>{data.availableSince && <p>{detail.firstObserved}: {date(data.availableSince)}</p>}<p>{copy.updated}: {new Date(data.generatedAt).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</p></section>
    </>}
  </div>;
}
