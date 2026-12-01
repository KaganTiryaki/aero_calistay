import type { AnalyticsEvent } from "@/lib/analytics/config";

export type AnalyticsPayload = { viewId: string; device: "mobile" | "desktop"; events: AnalyticsEvent[] };

export function startLandingAnalytics(send: (payload: AnalyticsPayload) => void, options: {
  document: Document; window: Window & typeof globalThis; sectionIds: readonly string[];
  viewId: string; device: "mobile" | "desktop";
  actions?: readonly string[]; clock?: () => number;
}) {
  const { document: doc, window: win, sectionIds, viewId, device } = options;
  if (win.location.pathname !== "/") return () => {};
  let active = true;
  const sent = new Set<string>();
  const clock = options.clock ?? Date.now;
  let lastActivity = clock(), lastTick = clock(), engaged = 0;
  const activity = () => { lastActivity = clock(); };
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
    lastTick = clock();
    if (doc.visibilityState === "hidden") clear();
    else { activity();record("page_view");measureScroll();sections.forEach(section => { observer?.unobserve(section);observer?.observe(section); }); }
  };
  const measureScroll = () => {
    const height = doc.documentElement?.scrollHeight - win.innerHeight;
    if (!(height > 0)) return;
    const progress = Math.min(100, win.scrollY / height * 100);
    for (const step of [25, 50, 75, 100]) if (progress >= step - 0.5) record("scroll_depth", String(step));
  };
  const scroll = () => { activity();measureScroll(); };
  const click = (event: MouseEvent) => {
    activity();
    const target = event.target as Element | null;
    if (target?.closest?.("a[data-analytics-apply]")) record("apply_click");
    const element = target?.closest?.("[data-analytics-action]");
    const action = element?.getAttribute?.("data-analytics-action");
    if (action && options.actions?.includes(action) && !(action.startsWith("faq:") && element?.getAttribute("aria-expanded") === "true")) record("interaction", action);
  };
  const interval = typeof win.setInterval === "function" ? win.setInterval(() => {
    const now = clock(), delta = Math.min(5000, Math.max(0, now - lastTick));lastTick = now;
    if (!active || doc.visibilityState === "hidden" || now - lastActivity > 60000) return;
    engaged += delta;
    for (const seconds of [15, 30, 60, 120]) if (engaged >= seconds * 1000) record("engagement", String(seconds));
  }, 1000) : null;
  sections.forEach(section => observer?.observe(section));
  doc.addEventListener("click", click, true);doc.addEventListener("visibilitychange", visible);
  doc.addEventListener("scroll", scroll, { passive: true });doc.addEventListener("pointerdown", activity, { passive: true });doc.addEventListener("keydown", activity);
  record("page_view");measureScroll();
  return () => { active = false;clear();observer?.disconnect();if (interval !== null) win.clearInterval(interval);doc.removeEventListener("click", click, true);doc.removeEventListener("visibilitychange", visible);doc.removeEventListener("scroll", scroll);doc.removeEventListener("pointerdown", activity);doc.removeEventListener("keydown", activity); };
}
