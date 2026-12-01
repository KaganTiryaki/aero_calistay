"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { analytics, operations } from "@/lib/content";
import { actionTargets, consentVersion, sectionIds, type ConsentChoice } from "@/lib/analytics/config";
import { startLandingAnalytics, type AnalyticsPayload } from "@/lib/analytics/tracker";

export function CookiePreferences() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [draftAnalytics, setDraftAnalytics] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const revision = useRef(0);
  const saving = useRef(false);
  const deniedLocally = useRef(false);
  const channel = useRef<BroadcastChannel | null>(null);
  const visit = useRef<{ viewId: string; device: "mobile" | "desktop" } | null>(null);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const customizeButton = useRef<HTMLButtonElement>(null);
  const analyticsInput = useRef<HTMLInputElement>(null);
  const wasCustomizing = useRef(false);
  useEffect(() => {
    if (customizing) analyticsInput.current?.focus();
    else if (wasCustomizing.current) customizeButton.current?.focus();
    wasCustomizing.current = customizing;
  }, [customizing]);
  const synchronize = useCallback(async () => {
    if (saving.current) return;
    const current = ++revision.current;setReady(false);
    try {
      const response = await fetch("/api/privacy/consent", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (current !== revision.current) return;
      setChoice(deniedLocally.current ? "denied" : data.choice === "accepted" || data.choice === "denied" ? data.choice : null);
    } catch { if (current === revision.current) { setChoice(null);setError(analytics.consent.loadError); } }
    finally { if (current === revision.current) setReady(true); }
  }, []);

  useEffect(() => {
    const revisionState = revision;
    void synchronize();
    if (typeof BroadcastChannel === "function") {
      channel.current = new BroadcastChannel("aero-cookie-preferences");
      channel.current.onmessage = () => { deniedLocally.current = false;void synchronize(); };
    }
    const visibility = () => { if (document.visibilityState === "visible") void synchronize(); };
    const restored = (event: PageTransitionEvent) => { if (event.persisted) void synchronize(); };
    document.addEventListener("visibilitychange", visibility);window.addEventListener("pageshow", restored);
    const preferences = () => { setCustomizing(false);setOpen(true); };
    window.addEventListener("aero:cookie-preferences", preferences);
    return () => { revisionState.current++;channel.current?.close();document.removeEventListener("visibilitychange", visibility);window.removeEventListener("pageshow", restored);window.removeEventListener("aero:cookie-preferences", preferences); };
  }, [synchronize]);

  useEffect(() => {
    if (pathname !== "/") { visit.current = null;return; }
    if (!ready || choice !== "accepted") return;
    if (!visit.current) visit.current = { viewId: crypto.randomUUID(), device: window.innerWidth < 768 ? "mobile" : "desktop" };
    let active = true;
    let timer: number | undefined;
    let retries = 0;
    const pending = new Map<string, AnalyticsPayload["events"][number]>();
    const controllers = new Set<AbortController>();
    let sending = false;
    const flush = async () => {
      timer = undefined;
      if (!active || sending || !pending.size) return;
      sending = true;
      const events = [...pending.values()].slice(0, 10);
      const controller = new AbortController();controllers.add(controller);
      try {
        const response = await fetch("/api/analytics", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...visit.current, events }), keepalive: true, signal: controller.signal });
        if (response.status === 403) { if (active) { setChoice(null);setOpen(true); }return; }
        if (!response.ok) throw new Error();
        for (const event of events) pending.delete(`${event.type}:${event.target}`);
        retries = 0;
      } catch { retries++; }
      finally {
        controllers.delete(controller);sending = false;
        if (active && pending.size && retries < 3) timer = window.setTimeout(() => void flush(), retries ? 2000 : 250);
      }
    };
    const stop = startLandingAnalytics(payload => {
      payload.events.forEach(event => pending.set(`${event.type}:${event.target}`, event));
      if (!timer && !sending) timer = window.setTimeout(() => void flush(), 250);
    }, { document, window, sectionIds, actions: actionTargets, ...visit.current });
    return () => { active = false;stop();if (timer) window.clearTimeout(timer);controllers.forEach(controller => controller.abort());pending.clear(); };
  }, [choice, ready, pathname]);

  async function save(next: ConsentChoice) {
    if (saving.current) return;
    saving.current = true;
    const current = ++revision.current;setBusy(true);setError("");
    if (next === "denied") { deniedLocally.current = true;setChoice("denied"); }
    try {
      const response = await fetch("/api/privacy/consent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ choice: next, version: consentVersion }) });
      if (!response.ok) throw new Error();
      if (current !== revision.current) return;
      deniedLocally.current = next === "denied";setChoice(next);setReady(true);setOpen(false);setCustomizing(false);
      channel.current?.postMessage({ changed: true });settingsButton.current?.focus();
    } catch { if (current === revision.current) { setError(analytics.consent.saveError);setOpen(true);setReady(true); } }
    finally { saving.current = false;setBusy(false); }
  }

  const visible = ready && (choice === null || open);
  return <>
    <button ref={settingsButton} type="button" className="cookie-settings" data-consent={choice ?? "unset"} aria-expanded={visible} aria-controls="cookie-preferences" onClick={() => { setCustomizing(false);setOpen(value => !value); }}><span aria-hidden className="cookie-status-dot" />{analytics.consent.settings}<span className="cookie-status">{choice === "accepted" ? analytics.consent.statusOn : choice === "denied" ? analytics.consent.statusOff : analytics.consent.statusChoose}</span></button>
    {visible && <section id="cookie-preferences" aria-labelledby="cookie-heading" className="cookie-banner">
      <div><p className="cookie-kicker">{analytics.consent.eyebrow}</p><h2 id="cookie-heading">{customizing ? analytics.consent.customTitle : analytics.consent.title}</h2>
        <p>{customizing ? analytics.consent.customDescription : analytics.consent.description}</p>
        {customizing ? <fieldset className="cookie-categories" disabled={busy}><legend className="sr-only">{analytics.consent.categories}</legend>
          <label className="cookie-category" htmlFor="cookie-required"><input id="cookie-required" type="checkbox" checked disabled /><span><strong>{analytics.consent.requiredLabel}</strong><small>{analytics.consent.requiredHelp}</small><em>{analytics.consent.alwaysActive}</em></span></label>
          <label className="cookie-category" htmlFor="cookie-analytics"><input ref={analyticsInput} id="cookie-analytics" type="checkbox" role="switch" aria-checked={draftAnalytics} checked={draftAnalytics} onChange={event => setDraftAnalytics(event.target.checked)} /><span><strong>{analytics.consent.analyticsLabel}</strong><small>{analytics.consent.analyticsHelp}</small></span></label>
        </fieldset> : <p className="cookie-detail">{analytics.consent.necessary}</p>}
        <Link href={operations.privacy.cookiesHref}>{analytics.consent.details}</Link>
        {choice && <p className="cookie-detail">{choice === "accepted" ? analytics.consent.accepted : analytics.consent.denied}</p>}
        {error && <p role="alert" className="cookie-error">{error}</p>}
      </div>
      <div className="cookie-actions">{customizing ? <><button type="button" disabled={busy} onClick={() => void save(draftAnalytics ? "accepted" : "denied")}>{busy ? analytics.consent.saving : analytics.consent.save}</button><button type="button" disabled={busy} onClick={() => setCustomizing(false)}>{analytics.consent.back}</button></> : <><button type="button" disabled={busy} onClick={() => void save("accepted")}>{busy ? analytics.consent.saving : analytics.consent.accept}</button>
        <button type="button" disabled={busy} onClick={() => void save("denied")}>{busy ? analytics.consent.saving : analytics.consent.reject}</button>
        <button ref={customizeButton} type="button" disabled={busy} onClick={() => { setDraftAnalytics(choice === "accepted");setCustomizing(true); }}>{analytics.consent.customize}</button></>}
      </div>
    </section>}
  </>;
}
