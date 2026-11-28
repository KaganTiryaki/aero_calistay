import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
test('analytics deduplicates views/clicks/sections, restricts access and expires old events',async()=>{
 const db=new PGlite();try{
  await db.exec('create role anon;create role authenticated;create role service_role;');
  await db.exec(readFileSync(new URL('../../supabase/migrations/202611280001_site_analytics.sql',import.meta.url),'utf8'));
  await db.exec('set role anon');await assert.rejects(()=>db.query('select * from public.site_analytics_events'),/permission denied/);await assert.rejects(()=>db.query("select public.site_analytics_summary()"),/permission denied/);await db.exec('reset role');
  const id=crypto.randomUUID(),events=JSON.stringify([{type:'page_view',target:''},{type:'apply_click',target:''},{type:'section_view',target:'vizyon'}]);
  for(let i=0;i<2;i++)await db.query('select public.record_site_analytics($1,$2,$3::jsonb)',[id,'mobile',events]);
  await db.query('select public.record_site_analytics($1,$2,$3::jsonb)',[crypto.randomUUID(),'desktop','[{"type":"page_view","target":""}]']);
  let summary=(await db.query('select public.site_analytics_summary() as data')).rows[0].data;
  assert.equal(summary.views,2);assert.equal(summary.applyClicks,1);assert.equal(summary.mobile,1);assert.equal(summary.desktop,1);assert.equal(summary.sections.vizyon,1);
  await assert.rejects(()=>db.query('select public.record_site_analytics($1,$2,$3::jsonb)',[id,'mobile','[{"type":"section_view","target":"katilimci"}]']),/INVALID_ANALYTICS/);
  await db.query("update public.site_analytics_events set created_at=now()-interval '25 hours'");
  summary=(await db.query('select public.site_analytics_summary() as data')).rows[0].data;assert.equal(summary.views,0);
  await db.query('select public.cleanup_site_analytics()');assert.equal((await db.query('select count(*)::int n from public.site_analytics_events')).rows[0].n,0);
 }finally{await db.close();}
});
