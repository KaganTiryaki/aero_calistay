import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';

test('detailed report separates devices, compares bounded periods and fills missing days/hours',async()=>{
 const db=new PGlite();try{
  await db.exec('create role anon;create role authenticated;create role service_role;create schema private;');
  for(const file of ['202611280001_site_analytics.sql','202612010001_analytics_insights.sql','202612010002_detailed_analytics.sql'])await db.exec(readFileSync(new URL('../../supabase/migrations/'+file,import.meta.url),'utf8'));
  const today="(now() at time zone 'Europe/Istanbul')::date";
  await db.exec(`insert into public.site_analytics_daily values
   (${today},'page_view','','mobile',10),(${today},'page_view','','desktop',5),
   (${today},'engagement','30','mobile',4),(${today},'interaction','faq:2','desktop',3),
   (${today}-7,'page_view','','mobile',20),(${today}-14,'page_view','','mobile',99),
   (${today}-1,'scroll_depth','75','desktop',2);`);
  const report=async(days,device='all')=>(await db.query('select public.site_analytics_detailed_report($1,$2) r',[days,device])).rows[0].r;
  let r=await report(7);assert.equal(r.views,15);assert.equal(r.previous.views,20);assert.equal(r.timeline.length,7);assert.equal(r.timeline.at(-1).engaged30,4);assert.equal(r.timeline[0].views,0);assert.equal(r.deviceBreakdown.length,2);assert.equal(r.hourly.length,24);
  r=await report(7,'mobile');assert.equal(r.views,10);assert.deepEqual(r.interactions,{});assert.equal(r.previous.views,20);assert.equal(r.deviceBreakdown.find(x=>x.device==='desktop').views,0);
  r=await report(30);assert.equal(r.views,134);assert.equal(r.previous,null);assert.equal(r.previousRange,null);assert.equal(r.timeline.length,30);
  for(const args of [[365,'all'],[7,'iphone'],[null,'all'],[7,null]])await assert.rejects(()=>report(...args),/INVALID/);
  // Today is always inside the 24h raw window. Legacy consent never enters the hourly report.
  await db.query('select public.record_site_analytics_v2($1,$2,$3::jsonb)',[crypto.randomUUID(),'mobile','[{"type":"page_view","target":""}]']);
  await db.query('select public.record_site_analytics($1,$2,$3::jsonb)',[crypto.randomUUID(),'desktop','[{"type":"page_view","target":""}]']);
  assert.equal((await report(1)).hourly.reduce((n,h)=>n+h.views,0),1);
  assert.equal((await report(1,'desktop')).hourly.reduce((n,h)=>n+h.views,0),0);
  await db.query(`insert into public.site_analytics_events(view_id,event_type,target,device,consent_version,created_at) values($1,'page_view','','desktop','v2',(${today}::timestamp at time zone 'Europe/Istanbul')+interval '30 minutes'),($2,'page_view','','desktop','v2',(${today}::timestamp at time zone 'Europe/Istanbul')-interval '1 second')`,[crypto.randomUUID(),crypto.randomUUID()]);
  r=await report(1,'desktop');assert.equal(r.hourly[0].views,1);assert.equal(r.hourly.reduce((n,h)=>n+h.views,0),1,'local midnight splits days independently of UTC');
  for(const role of ['anon','authenticated']){await db.exec(`set role ${role}`);await assert.rejects(()=>report(7),/permission denied/);await db.exec('reset role');}
 }finally{await db.close();}
});
