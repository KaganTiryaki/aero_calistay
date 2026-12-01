// Local-only RPC fixture backed by the real analytics migration. Never connects to production.
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
await db.exec('create role anon;create role authenticated;create role service_role;');
await db.exec('create schema private;');
await db.exec(readFileSync(new URL('../../supabase/migrations/202611280001_site_analytics.sql',import.meta.url),'utf8'));
await db.exec(readFileSync(new URL('../../supabase/migrations/202612010001_analytics_insights.sql',import.meta.url),'utf8'));
await db.exec(readFileSync(new URL('../../supabase/migrations/202612010002_detailed_analytics.sql',import.meta.url),'utf8'));
// Synthetic local chart data, never sent to the real Supabase project.
for(let age=6;age>=0;age--){
 for(let i=0;i<7-age;i++){
  const events=[{type:'page_view',target:''},{type:'section_view',target:'vizyon'},...[25,50,75].map(step=>({type:'scroll_depth',target:String(step)})),{type:'interaction',target:i%2?'instagram':'faq:1'}];
  if(i%2===0)events.push({type:'engagement',target:'15'},{type:'engagement',target:'30'});if(i%3===0)events.push({type:'apply_click',target:''});
  await db.query('select public.record_site_analytics_v2($1,$2,$3::jsonb)',[crypto.randomUUID(),i%2?'desktop':'mobile',JSON.stringify(events)]);
 }
 if(age){await db.query("update public.site_analytics_daily set day=(now() at time zone 'Europe/Istanbul')::date-$1::int where day=(now() at time zone 'Europe/Istanbul')::date",[age]);await db.query("update public.site_analytics_events set created_at=created_at-$1::int*interval '1 day' where (created_at at time zone 'Europe/Istanbul')::date=(now() at time zone 'Europe/Istanbul')::date",[age]);}
}
const user={id:'11111111-1111-4111-8111-111111111111',aud:'authenticated',role:'authenticated',email:'local-admin@example.test',app_metadata:{provider:'email'},user_metadata:{},created_at:new Date().toISOString()};
const server=http.createServer(async(req,res)=>{
 res.setHeader('Content-Type','application/json');
 try{
  if(req.method==='POST'&&req.url==='/rest/v1/rpc/record_site_analytics_v2'){
   let text='';for await(const chunk of req)text+=chunk;const p=JSON.parse(text);
   await db.query('select public.record_site_analytics_v2($1,$2,$3::jsonb)',[p.p_view_id,p.p_device,JSON.stringify(p.p_events)]);res.end('null');return;
  }
  if(req.method==='POST'&&req.url==='/rest/v1/rpc/site_analytics_report'){let text='';for await(const chunk of req)text+=chunk;const p=JSON.parse(text);res.end(JSON.stringify((await db.query('select public.site_analytics_report($1) as r',[p.p_days])).rows[0].r));return;}
  if(req.method==='POST'&&req.url==='/rest/v1/rpc/site_analytics_detailed_report'){let text='';for await(const chunk of req)text+=chunk;const p=JSON.parse(text);res.end(JSON.stringify((await db.query('select public.site_analytics_detailed_report($1,$2) as r',[p.p_days,p.p_device])).rows[0].r));return;}
  if(req.url.startsWith('/auth/v1/user')){res.end(JSON.stringify(user));return;}
  if(req.url.startsWith('/rest/v1/staff_members')){res.end(JSON.stringify([{user_id:user.id,event_id:'22222222-2222-4222-8222-222222222222',role:'admin',active:true}]));return;}
  if(req.url==='/session'){
   const now=Math.floor(Date.now()/1000),encode=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
   const token=encode({alg:'HS256',typ:'JWT'})+'.'+encode({sub:user.id,aud:'authenticated',role:'authenticated',iss:'http://127.0.0.1:3051/auth/v1',iat:now,exp:now+3600})+'.'+Buffer.from('local-fixture-only').toString('base64url');
   const session='base64-'+encode({access_token:token,refresh_token:'local-fixture-only',token_type:'bearer',expires_in:3600,expires_at:now+3600,user});
   res.statusCode=302;res.setHeader('Set-Cookie',`sb-127-auth-token=${session}; HttpOnly; SameSite=Lax; Path=/`);res.setHeader('Location','http://127.0.0.1:3048/panel/analiz');res.end();return;
  }
  if(req.method==='GET'&&req.url==='/summary'){res.end(JSON.stringify((await db.query('select public.site_analytics_summary() as data')).rows[0].data));return;}
  if(req.method==='GET'&&req.url==='/report'){res.end(JSON.stringify((await db.query('select public.site_analytics_report(7) as data')).rows[0].data));return;}
  res.statusCode=404;res.end('{}');
 }catch{res.statusCode=500;res.end('{"error":"fixture failure"}');}
});
server.listen(3051,'127.0.0.1',()=>console.log('Analytics test RPC ready on 127.0.0.1:3051'));
