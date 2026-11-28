// Run after analytics-smoke-server.mjs and analytics-smoke-app.mjs.
import assert from 'node:assert/strict';
const base='http://127.0.0.1:3048';
const summary=async()=>await(await fetch('http://127.0.0.1:3051/summary')).json();
const before=await summary();
const payload={viewId:crypto.randomUUID(),device:'desktop',events:[{type:'page_view',target:''},{type:'apply_click',target:''},{type:'section_view',target:'vizyon'}]};
const post=(path,body,cookie='',referer=base+'/')=>fetch(base+path,{method:'POST',headers:{origin:base,referer,'content-type':'application/json',cookie},body:JSON.stringify(body)});
assert.equal((await post('/api/analytics',payload)).status,403);
const accepted=await post('/api/privacy/consent',{choice:'accepted'});assert.equal(accepted.status,200);
const acceptedCookie=accepted.headers.get('set-cookie').split(';')[0];
assert.equal((await post('/api/analytics',payload,acceptedCookie,base+'/katilimci')).status,403);
for(let i=0;i<2;i++)assert.equal((await post('/api/analytics',payload,acceptedCookie)).status,200);
const after=await summary();assert.equal(after.views,before.views+1);assert.equal(after.applyClicks,before.applyClicks+1);assert.equal(after.desktop,before.desktop+1);assert.equal(after.sections.vizyon,(before.sections.vizyon??0)+1);
const denied=await post('/api/privacy/consent',{choice:'denied'});const deniedCookie=denied.headers.get('set-cookie').split(';')[0];
assert.equal((await post('/api/analytics',{...payload,viewId:crypto.randomUUID()},deniedCookie)).status,403);
assert.equal((await summary()).views,after.views);
console.log('PASS: real HTTP -> consent -> Next API -> Supabase SDK -> PostgreSQL RPC -> four metrics; retries deduplicate and rejection blocks writes.');
