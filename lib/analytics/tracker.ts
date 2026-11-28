import type { AnalyticsEvent } from "@/lib/analytics/config";

export type AnalyticsPayload = { viewId: string; device: "mobile" | "desktop"; events: AnalyticsEvent[] };

export function startLandingAnalytics(send: (payload: AnalyticsPayload) => void, options: {
  document: Document; window: Window & typeof globalThis; sectionIds: readonly string[];
  viewId: string; device: "mobile" | "desktop";
}) {
  const { document: doc, window: win, sectionIds, viewId, device } = options;
  if (win.location.pathname !== "/") return () => {};
  let active = true;
  const sent = new Set<string>();
  const timers = new Map<Element, number>();
  const record = (type: AnalyticsEvent["type"], target = "") => {
    const key = `${type}:${target}`;
    if (!active || doc.visibilityState === "hidden" || sent.has(key)) return;
    sent.add(key);send({ viewId, device, events: [{ type, target }] });
  };
  const clear = () => { timers.forEach(timer => win.clearTimeout(timer));timers.clear(); };
  const observer = typeof win.IntersectionObserver === "function" ? new win.IntersectionObserver(entries => {
    for (const entry of entries) {
      const target = entry.target;
      if (!entry.isIntersecting || doc.visibilityState === "hidden") {
        const timer = timers.get(target);if (timer) win.clearTimeout(timer);timers.delete(target);
      } else if (!timers.has(target) && !sent.has(`section_view:${target.id}`)) {
        timers.set(target, win.setTimeout(() => { timers.delete(target);record("section_view", target.id); }, 1000));
      }
    }
  }, { rootMargin: "-15% 0px -15% 0px", threshold: 0 }) : null;
  const sections = sectionIds.map(id => doc.querySelector(`#${id}`)).filter((item): item is Element => item !== null);
  const visible = () => {
    if (doc.visibilityState === "hidden") clear();
    else { record("page_view");sections.forEach(section => { observer?.unobserve(section);observer?.observe(section); }); }
  };
  const click = (event: MouseEvent) => {
    const target = event.target as Element | null;
    if (target?.closest?.("a[data-analytics-apply]")) record("apply_click");
  };
  sections.forEach(section => observer?.observe(section));
  doc.addEventListener("click", click, true);doc.addEventListener("visibilitychange", visible);
  record("page_view");
  return () => { active = false;clear();observer?.disconnect();doc.removeEventListener("click", click, true);doc.removeEventListener("visibilitychange", visible); };
}
