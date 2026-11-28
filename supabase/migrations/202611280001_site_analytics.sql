-- First-party landing analytics: no account IDs, IPs, URLs, form or receipt data.
create table public.site_analytics_events (
  view_id uuid not null,
  event_type text not null check(event_type in ('page_view','apply_click','section_view')),
  target text not null default '',
  device text not null check(device in ('mobile','desktop')),
  consent_version text not null default 'v1' check(consent_version='v1'),
  created_at timestamptz not null default now(),
  primary key(view_id,event_type,target),
  check ((event_type in ('page_view','apply_click') and target='') or
    (event_type='section_view' and target in ('anasayfa','vizyon','ekipler','ekibimiz','surec','sss','iletisim','aero-frc')))
);
create index site_analytics_events_created_at_idx on public.site_analytics_events(created_at);
alter table public.site_analytics_events enable row level security;
revoke all on public.site_analytics_events from public,anon,authenticated;

create function public.cleanup_site_analytics() returns void
language sql security definer set search_path=public,pg_temp as $$
  delete from public.site_analytics_events where created_at < now()-interval '24 hours';
$$;

create function public.record_site_analytics(p_view_id uuid,p_device text,p_events jsonb) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
declare e jsonb;
begin
  if p_view_id is null or p_device is null or p_device not in ('mobile','desktop')
    or p_events is null or jsonb_typeof(p_events)<>'array' then raise exception 'INVALID_ANALYTICS'; end if;
  if jsonb_array_length(p_events) not between 1 and 10 then raise exception 'INVALID_ANALYTICS'; end if;
  for e in select value from jsonb_array_elements(p_events) loop
    if jsonb_typeof(e)<>'object' or not(e ? 'type' and e ? 'target')
      or (e-'type'-'target')<>'{}'::jsonb or jsonb_typeof(e->'type')<>'string' or jsonb_typeof(e->'target')<>'string'
      or not ((e->>'type' in ('page_view','apply_click') and e->>'target'='')
        or (e->>'type'='section_view' and e->>'target' in ('anasayfa','vizyon','ekipler','ekibimiz','surec','sss','iletisim','aero-frc')))
      then raise exception 'INVALID_ANALYTICS'; end if;
  end loop;
  perform public.cleanup_site_analytics();
  -- Child events can arrive before the initial request. Always establish the view.
  insert into public.site_analytics_events(view_id,event_type,target,device)
    values(p_view_id,'page_view','',p_device) on conflict do nothing;
  for e in select value from jsonb_array_elements(p_events) loop
    insert into public.site_analytics_events(view_id,event_type,target,device)
      values(p_view_id,e->>'type',e->>'target',p_device) on conflict do nothing;
  end loop;
end;
$$;

create function public.site_analytics_summary() returns jsonb
language sql security definer set search_path=public,pg_temp as $$
 with recent as (select * from public.site_analytics_events where created_at >= now()-interval '24 hours'),
 sections as (select target,count(*) as n from recent where event_type='section_view'
   and view_id in (select view_id from recent where event_type='page_view') group by target)
 select jsonb_build_object(
  'views',(select count(*) from recent where event_type='page_view'),
  'applyClicks',(select count(*) from recent where event_type='apply_click' and view_id in (select view_id from recent where event_type='page_view')),
  'mobile',(select count(*) from recent where event_type='page_view' and device='mobile'),
  'desktop',(select count(*) from recent where event_type='page_view' and device='desktop'),
  'sections',coalesce((select jsonb_object_agg(target,n) from sections),'{}'::jsonb),
  'windowHours',24,'generatedAt',now()
 );
$$;
revoke all on function public.record_site_analytics(uuid,text,jsonb),public.site_analytics_summary(),public.cleanup_site_analytics() from public,anon,authenticated;
grant execute on function public.record_site_analytics(uuid,text,jsonb),public.site_analytics_summary(),public.cleanup_site_analytics() to service_role;

-- Schedule when pg_cron is already installed; also cleaned opportunistically on writes.
do $$ begin
  if not exists(select 1 from pg_extension where extname='pg_cron')
    and exists(select 1 from pg_available_extensions where name='pg_cron') then
    create extension if not exists pg_cron;
  end if;
  if exists(select 1 from pg_extension where extname='pg_cron') then
    perform cron.schedule('aero-cleanup-site-analytics','*/5 * * * *','select public.cleanup_site_analytics()');
  end if;
end $$;
