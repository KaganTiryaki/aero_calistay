import test from 'node:test';
import assert from 'node:assert/strict';
import { startLandingAnalytics } from '../../lib/analytics/tracker.ts';
function environment(path='/') {
 const handlers=new Map(),timers=new Map(),observed=[];let seq=0,callback;
 const elements=[{id:'vizyon'},{id:'sss'}];
 const doc={visibilityState:'visible',querySelector:s=>elements.find(e=>`#${e.id}`===s),addEventListener:(n,f)=>handlers.set(n,f),removeEventListener:n=>handlers.delete(n)};
 const win={location:{pathname:path},innerWidth:390,setTimeout:f=>{timers.set(++seq,f);return seq;},clearTimeout:id=>timers.delete(id),IntersectionObserver:class{constructor(fn){callback=fn;}observe(e){observed.push(e);}unobserve(){}disconnect(){observed.length=0;}}};
 return {doc,win,handlers,timers,elements,intersect:(e,visible)=>callback([{target:e,isIntersecting:visible}]),tick:()=>{const pending=[...timers.values()];timers.clear();pending.forEach(f=>f());}};
}
test('landing tracker measures only allowed sections after dwell and deduplicates clicks',()=>{
 const env=environment(),events=[];const stop=startLandingAnalytics(p=>events.push(p),{document:env.doc,window:env.win,sectionIds:['vizyon','sss'],viewId:crypto.randomUUID(),device:'mobile'});
 assert.equal(events.length,1);assert.equal(events[0].events[0].type,'page_view');
 env.intersect(env.elements[0],true);env.intersect(env.elements[0],false);env.tick();assert.equal(events.length,1);
 env.intersect(env.elements[0],true);env.tick();env.intersect(env.elements[0],true);env.tick();assert.equal(events.length,2);
 const click={target:{closest:()=>({})}};env.handlers.get('click')(click);env.handlers.get('click')(click);assert.equal(events.length,3);assert.equal(events[2].events[0].type,'apply_click');
 env.intersect(env.elements[1],true);stop();env.tick();assert.equal(events.length,3);assert.equal(env.handlers.size,0);
});
test('private routes and hidden sections never emit analytics',()=>{
 const privateEnv=environment('/katilimci');const events=[];startLandingAnalytics(p=>events.push(p),{document:privateEnv.doc,window:privateEnv.win,sectionIds:['vizyon'],viewId:crypto.randomUUID(),device:'mobile'});assert.equal(events.length,0);
 const env=environment();const stop=startLandingAnalytics(p=>events.push(p),{document:env.doc,window:env.win,sectionIds:['vizyon'],viewId:crypto.randomUUID(),device:'mobile'});
 env.intersect(env.elements[0],true);env.doc.visibilityState='hidden';env.handlers.get('visibilitychange')();env.tick();assert.equal(events.length,1);stop();
});
test('behavior tracking uses bounded codes, milestones and visible active time only',()=>{
 const env=environment();let now=0,interval;const events=[];
 env.doc.documentElement={scrollHeight:2000};env.win.innerHeight=1000;env.win.scrollY=500;env.win.setInterval=fn=>{interval=fn;return 1;};env.win.clearInterval=()=>{};
 const stop=startLandingAnalytics(p=>events.push(...p.events),{document:env.doc,window:env.win,sectionIds:[],viewId:crypto.randomUUID(),device:'mobile',actions:['instagram','faq:1'],clock:()=>now});
 assert.ok(events.some(e=>e.type==='scroll_depth'&&e.target==='50'));
 const click=action=>({target:{closest:s=>s==='a[data-analytics-apply]'?null:{getAttribute:key=>key==='data-analytics-action'?action:'false'}}});
 env.handlers.get('click')(click('instagram'));env.handlers.get('click')(click('private@example.com'));assert.equal(events.filter(e=>e.type==='interaction').length,1);
 for(let i=0;i<15;i++){now+=1000;interval();}assert.ok(events.some(e=>e.type==='engagement'&&e.target==='15'));
 env.doc.visibilityState='hidden';for(let i=0;i<40;i++){now+=1000;interval();}assert.ok(!events.some(e=>e.type==='engagement'&&e.target==='30'));
 stop();assert.equal(env.handlers.size,0);
});
