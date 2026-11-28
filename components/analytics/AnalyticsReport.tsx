"use client";
import { useEffect, useRef, useState } from "react";
import { analytics } from "@/lib/content";
import { sectionIds } from "@/lib/analytics/config";

type Summary = { views: number; applyClicks: number; mobile: number; desktop: number; sections: Record<string, number>; generatedAt: string };

export function AnalyticsReport() {
  const copy = analytics.report;
  const [data, setData] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const generation = useRef(0);
  async function load() {
    const current = ++generation.current;setLoading(true);setError("");
    try {
      const response = await fetch("/api/panel/analytics", { cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 403 ? copy.forbidden : copy.unavailable);
      const body: Summary = await response.json();
      if (current === generation.current) setData(body);
    } catch (reason) { if (current === generation.current) setError(reason instanceof Error ? reason.message : copy.unavailable); }
    finally { if (current === generation.current) setLoading(false); }
  }
  useEffect(() => { void load();return () => { generation.current++; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const count = (n: number) => new Intl.NumberFormat("tr-TR").format(n);
  const ratio = (n: number) => `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(data?.views ? n / data.views * 100 : 0)}%`;
  return <div className="ops-stack">
    <div className="ops-page-head"><div><h1>{copy.title}</h1><p>{copy.description}</p></div><button type="button" disabled={loading} onClick={() => void load()}>{copy.refresh}</button></div>
    {loading && <p role="status">{copy.loading}</p>}
    {error && <p className="ops-error" role="alert">{error}</p>}
    {data && <>
      <div className="ops-grid"><section className="ops-card"><h2>{copy.visits}</h2><p className="analytics-total">{count(data.views)}</p><p>{copy.visitHelp}</p></section>
        <section className="ops-card"><h2>{copy.clicks}</h2><p className="analytics-total">{count(data.applyClicks)} <small>{ratio(data.applyClicks)}</small></p><p>{copy.clickHelp}</p></section></div>
      {!data.views && <p className="ops-note">{copy.empty}</p>}
      <section className="ops-card"><h2>{copy.sections}</h2><p>{copy.sectionHelp}</p><div className="ops-table-wrap"><table className="ops-table"><thead><tr><th>{copy.section}</th><th>{copy.viewed}</th><th>{copy.ratio}</th></tr></thead>
        <tbody>{sectionIds.map(id => <tr key={id}><td>{copy.sectionLabels[id]}</td><td>{count(data.sections[id] ?? 0)}</td><td>{ratio(data.sections[id] ?? 0)}</td></tr>)}</tbody></table></div></section>
      <section className="ops-card"><h2>{copy.devices}</h2><div className="ops-grid"><div><strong>{copy.mobile}</strong><p className="analytics-total">{count(data.mobile)} <small>{ratio(data.mobile)}</small></p></div><div><strong>{copy.desktop}</strong><p className="analytics-total">{count(data.desktop)} <small>{ratio(data.desktop)}</small></p></div></div><p>{copy.deviceHelp}</p></section>
      <p className="ops-note">{copy.scopeHelp}</p><p className="ops-note">{copy.updated}: {new Date(data.generatedAt).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</p>
    </>}
  </div>;
}
