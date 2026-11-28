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
