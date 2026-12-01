import test from 'node:test';
import assert from 'node:assert/strict';
import {NextRequest} from 'next/server.js';
import {readConsent} from '../../lib/analytics/config.ts';
import {loadServerRoute} from '../helpers/server-route.mjs';
import {loadPanelRoute,staff} from '../helpers/panel-route.mjs';
test('expanded scope needs v2 acceptance while previous rejection remains respected',()=>{
 const now=Date.now();assert.equal(readConsent(`v1.accepted.${now}`,now),null);assert.equal(readConsent(`v1.denied.${now}`,now),'denied');assert.equal(readConsent(`v2.accepted.${now}`,now),'accepted');
});
test('accepting stale notice cannot silently grant the expanded scope',async()=>{
 const r=loadServerRoute('privacy/consent');assert.equal((await r.POST(r.request({choice:'accepted'}))).status,409);
 assert.equal((await r.POST(r.request({choice:'accepted',version:'v2'}))).status,200);
 assert.equal((await r.POST(r.request({choice:'denied'}))).status,200);
});
test('new analytics accepts only fixed interaction/scroll/engagement targets',async()=>{
 const calls=[];const r=loadServerRoute('analytics',{db:{rpc:async(n,args)=>{calls.push(args);return {error:null};}}});
 function req(events,cookie=`v2.accepted.${Date.now()}`){return new NextRequest('https://test.example.com/api/analytics',{method:'POST',headers:{origin:'https://test.example.com',host:'test.example.com',referer:'https://test.example.com/','content-type':'application/json',cookie:`aero_cookie_preferences=${cookie}`},body:JSON.stringify({viewId:crypto.randomUUID(),device:'desktop',events})});}
 assert.equal((await r.POST(req([{type:'interaction',target:'faq:1'},{type:'scroll_depth',target:'50'},{type:'engagement',target:'30'}]))).status,200);
 for(const e of [{type:'interaction',target:'email:someone@example.com'},{type:'scroll_depth',target:'63'},{type:'engagement',target:'9999'}])assert.equal((await r.POST(req([e]))).status,400);
 assert.equal((await r.POST(req([{type:'page_view',target:''}],`v1.accepted.${Date.now()}`))).status,403);assert.equal(calls.length,1);
});
test('report periods are bounded and admin-only',async()=>{
 const calls=[];const r=loadPanelRoute('analytics',{staff,db:{rpc:async(n,args)=>{calls.push({n,args});return {data:{views:0},error:null};}}});
 const request=days=>new NextRequest(`https://test.example.com/api/panel/analytics?days=${days}`);
 assert.equal((await r.GET(request(30))).status,200);assert.equal(calls[0].n,'site_analytics_detailed_report');assert.equal(calls[0].args.p_days,30);assert.equal(calls[0].args.p_device,'all');
 assert.equal((await r.GET(request(365))).status,400);assert.equal(calls.length,1);
});

test('report validates device filters and allows a two-week period',async()=>{
 const calls=[];const r=loadPanelRoute('analytics',{staff,db:{rpc:async(n,args)=>{calls.push(args);return {data:{views:0},error:null};}}});
 const req=(query)=>new NextRequest(`https://test.example.com/api/panel/analytics?${query}`);
 assert.equal((await r.GET(req('days=14&device=mobile'))).status,200);assert.equal(calls[0].p_device,'mobile');
 for(const query of ['device=iphone','days=0','days=NaN'])assert.equal((await r.GET(req(query))).status,400);
 assert.equal(calls.length,1);
 const denied=loadPanelRoute('analytics',{db:{rpc:()=>{throw Error('must not query');}}});assert.equal((await denied.GET(req('days=7'))).status,403);
});
