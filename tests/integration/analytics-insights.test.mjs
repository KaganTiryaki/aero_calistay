import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
test('daily totals survive raw expiry, deduplicate retries and have no visitor identifiers',async()=>{
 const db=new PGlite();try{
  await db.exec('create role anon;create role authenticated;create role service_role;create schema private;');
  for(const file of ['202611280001_site_analytics.sql','202612010001_analytics_insights.sql'])await db.exec(readFileSync(new URL('../../supabase/migrations/'+file,import.meta.url),'utf8'));
  const id=crypto.randomUUID();const events=JSON.stringify([{type:'page_view',target:''},{type:'interaction',target:'faq:1'},{type:'scroll_depth',target:'75'},{type:'engagement',target:'30'}]);
  for(let i=0;i<2;i++)await db.query('select public.record_site_analytics_v2($1,$2,$3::jsonb)',[id,'mobile',events]);
  let report=(await db.query('select public.site_analytics_report(7) as r')).rows[0].r;
  assert.equal(report.views,1);assert.equal(report.interactions['faq:1'],1);assert.equal(report.scrollDepths['75'],1);assert.equal(report.engagement['30'],1);assert.equal(report.timeline.length,7);
  await db.query('select public.record_site_analytics($1,$2,$3::jsonb)',[crypto.randomUUID(),'desktop','[{"type":"page_view","target":""}]']);
  report=(await db.query('select public.site_analytics_report(7) as r')).rows[0].r;assert.equal(report.views,1,'legacy consent is not copied into the expanded report');
  await db.exec("update public.site_analytics_events set created_at=now()-interval '25 hours';select public.cleanup_site_analytics();");
  report=(await db.query('select public.site_analytics_report(7) as r')).rows[0].r;assert.equal(report.views,1);assert.equal((await db.query('select count(*)::int n from public.site_analytics_events')).rows[0].n,0);
  const columns=(await db.query("select column_name from information_schema.columns where table_name='site_analytics_daily'")).rows.map(x=>x.column_name);assert.ok(!columns.includes('view_id'));assert.ok(!columns.includes('ip_address'));
  await db.exec('set role anon');await assert.rejects(()=>db.query('select * from public.site_analytics_daily'),/permission denied/);await assert.rejects(()=>db.query('select public.site_analytics_report(7)'),/permission denied/);await db.exec('reset role');
  await db.exec("update public.site_analytics_daily set day=current_date-40;select public.cleanup_site_analytics();");assert.equal((await db.query('select count(*)::int n from public.site_analytics_daily')).rows[0].n,0);
 }finally{await db.close();}
});
