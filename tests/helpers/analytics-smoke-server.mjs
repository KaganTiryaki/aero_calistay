// Local-only RPC fixture backed by the real analytics migration. Never connects to production.
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
await db.exec('create role anon;create role authenticated;create role service_role;');
await db.exec(readFileSync(new URL('../../supabase/migrations/202611280001_site_analytics.sql',import.meta.url),'utf8'));
const server=http.createServer(async(req,res)=>{
 res.setHeader('Content-Type','application/json');
 try{
  if(req.method==='POST'&&req.url==='/rest/v1/rpc/record_site_analytics'){
   let text='';for await(const chunk of req)text+=chunk;const p=JSON.parse(text);
   await db.query('select public.record_site_analytics($1,$2,$3::jsonb)',[p.p_view_id,p.p_device,JSON.stringify(p.p_events)]);res.end('null');return;
  }
  if(req.method==='GET'&&req.url==='/summary'){res.end(JSON.stringify((await db.query('select public.site_analytics_summary() as data')).rows[0].data));return;}
  res.statusCode=404;res.end('{}');
 }catch{res.statusCode=500;res.end('{"error":"fixture failure"}');}
});
server.listen(3051,'127.0.0.1',()=>console.log('Analytics test RPC ready on 127.0.0.1:3051'));
