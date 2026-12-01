// Run after analytics-smoke-server.mjs and analytics-smoke-app.mjs.
import assert from 'node:assert/strict';
const base='http://127.0.0.1:3048';
const summary=async()=>await(await fetch('http://127.0.0.1:3051/report')).json();
const before=await summary();
const payload={viewId:crypto.randomUUID(),device:'desktop',events:[{type:'page_view',target:''},{type:'apply_click',target:''},{type:'section_view',target:'vizyon'},{type:'interaction',target:'faq:1'},{type:'scroll_depth',target:'75'},{type:'engagement',target:'30'}]};
const post=(path,body,cookie='',referer=base+'/')=>fetch(base+path,{method:'POST',headers:{origin:base,referer,'content-type':'application/json',cookie},body:JSON.stringify(body)});
assert.equal((await post('/api/analytics',payload)).status,403);
const accepted=await post('/api/privacy/consent',{choice:'accepted',version:'v2'});assert.equal(accepted.status,200);
const acceptedCookie=accepted.headers.get('set-cookie').split(';')[0];
assert.equal((await post('/api/analytics',payload,acceptedCookie,base+'/katilimci')).status,403);
for(let i=0;i<2;i++)assert.equal((await post('/api/analytics',payload,acceptedCookie)).status,200);
const after=await summary();assert.equal(after.views,before.views+1);assert.equal(after.applyClicks,before.applyClicks+1);assert.equal(after.desktop,before.desktop+1);assert.equal(after.sections.vizyon,(before.sections.vizyon??0)+1);
assert.equal(after.interactions['faq:1'],(before.interactions['faq:1']??0)+1);assert.equal(after.scrollDepths['75'],(before.scrollDepths['75']??0)+1);assert.equal(after.engagement['30'],(before.engagement['30']??0)+1);
const denied=await post('/api/privacy/consent',{choice:'denied'});const deniedCookie=denied.headers.get('set-cookie').split(';')[0];
assert.equal((await post('/api/analytics',{...payload,viewId:crypto.randomUUID()},deniedCookie)).status,403);
assert.equal((await summary()).views,after.views);
console.log('PASS: real HTTP -> v2 consent -> Next API -> Supabase SDK -> PostgreSQL daily report; visits, clicks, sections, devices, interactions, scroll and engagement verified.');
