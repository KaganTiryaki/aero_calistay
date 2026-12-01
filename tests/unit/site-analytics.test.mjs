import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server.js';
import { loadServerRoute } from '../helpers/server-route.mjs';
import { loadPanelRoute, staff } from '../helpers/panel-route.mjs';
const id='11111111-1111-4111-8111-111111111111';
const payload={viewId:id,device:'mobile',events:[{type:'page_view',target:''}]};
function request(body=payload, consent='v2.accepted.'+Date.now(), origin='https://test.example.com'){
 return new NextRequest('https://test.example.com/api/analytics',{method:'POST',headers:{origin,host:'test.example.com','content-type':'application/json',referer:'https://test.example.com/',...(consent?{cookie:`aero_cookie_preferences=${consent}`}:{})},body:JSON.stringify(body)});
}
test('analytics never writes without current explicit consent',async()=>{
 let writes=0;const r=loadServerRoute('analytics',{db:{rpc:async()=>{writes++;return {error:null};}}});
 for(const value of ['', 'v1.denied.'+Date.now(),'v0.accepted.'+Date.now(),'v1.accepted.1','v1.accepted.'+(Date.now()+86400000)])assert.equal((await r.POST(request(payload,value))).status,403);
 assert.equal(writes,0);
});
test('analytics rejects cross origin, private screen referrers and extra personal fields',async()=>{
 let writes=0;const r=loadServerRoute('analytics',{db:{rpc:async()=>{writes++;return {error:null};}}});
 assert.equal((await r.POST(request(payload,undefined,'https://evil.example'))).status,403);
 const privateReq=request();privateReq.headers.set('referer','https://test.example.com/katilimci?email=private@example.com');assert.equal((await r.POST(privateReq)).status,403);
 assert.equal((await r.POST(request({...payload,email:'private@example.com'}))).status,400);
 assert.equal((await r.POST(request({...payload,events:[{type:'section_view',target:'katilimci'}]}))).status,400);
 assert.equal(writes,0);
});
test('accepted analytics writes only the bounded event schema and surfaces storage failure',async()=>{
 const calls=[];let error=null;const r=loadServerRoute('analytics',{db:{rpc:async(name,args)=>{calls.push({name,args});return {error};}}});
 assert.equal((await r.POST(request())).status,200);assert.equal(calls[0].name,'record_site_analytics_v2');assert.deepEqual(Object.keys(calls[0].args).sort(),['p_device','p_events','p_view_id']);
 assert.equal(calls[0].args.p_view_id,id);error={message:'missing migration'};assert.equal((await r.POST(request())).status,503);
});
test('consent is optional, versioned, persists both choices and rejects foreign requests',async()=>{
 const r=loadServerRoute('privacy/consent');
 for(const choice of ['accepted','denied']){
  const res=await r.POST(r.request({choice,version:'v2'}));assert.equal(res.status,200);const cookie=res.headers.get('set-cookie');assert.match(cookie,/HttpOnly/i);assert.match(cookie,/SameSite=Lax/i);assert.match(cookie,/Max-Age=15552000/i);assert.ok(cookie.includes(`v2.${choice}.`));
 }
 const foreign=r.request({choice:'accepted'});foreign.headers.set('origin','https://evil.example');assert.equal((await r.POST(foreign)).status,403);
 assert.equal((await r.POST(r.request({choice:'anything'}))).status,400);
});
test('analytics summary requires an administrator and fails explicitly if unavailable',async()=>{
 let calls=0;const db={rpc:async()=>{calls++;return {data:null,error:{message:'not ready'}};}};
 const no=loadPanelRoute('analytics',{db});assert.equal((await no.GET()).status,403);assert.equal(calls,0);
 const yes=loadPanelRoute('analytics',{db,staff});assert.equal((await yes.GET()).status,503);
});
