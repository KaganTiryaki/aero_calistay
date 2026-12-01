-- Keep only anonymous daily counts beyond the existing 24-hour raw window.
create table public.site_analytics_daily (
 day date not null, event_type text not null, target text not null, device text not null check(device in ('mobile','desktop')),
 total bigint not null check(total>0), primary key(day,event_type,target,device)
);
alter table public.site_analytics_daily enable row level security;
revoke all on public.site_analytics_daily from public,anon,authenticated;

create or replace function private.valid_site_analytics_event(e jsonb) returns boolean
language sql immutable set search_path=public,pg_temp as $$
 select coalesce(jsonb_typeof(e)='object' and e ? 'type' and e ? 'target'
  and (e-'type'-'target')='{}'::jsonb and jsonb_typeof(e->'type')='string' and jsonb_typeof(e->'target')='string'
  and ((e->>'type' in ('page_view','apply_click') and e->>'target'='')
   or (e->>'type'='section_view' and e->>'target' in ('anasayfa','vizyon','ekipler','ekibimiz','surec','sss','iletisim','aero-frc'))
   or (e->>'type'='scroll_depth' and e->>'target' in ('25','50','75','100'))
   or (e->>'type'='engagement' and e->>'target' in ('15','30','60','120'))
   or (e->>'type'='interaction' and (e->>'target' in ('instagram','tiktok','email','participant_login')
     or e->>'target' ~ '^(faq:([0-9]|1[0-7])|discipline:[0-6]|gallery:[0-2]|nav:(anasayfa|vizyon|ekipler|ekibimiz|surec|sss|iletisim|aero-frc))$'))),false);
$$;
revoke all on function private.valid_site_analytics_event(jsonb) from public,anon,authenticated;

alter table public.site_analytics_events drop constraint site_analytics_events_event_type_check;
alter table public.site_analytics_events drop constraint site_analytics_events_check;
alter table public.site_analytics_events drop constraint site_analytics_events_consent_version_check;
alter table public.site_analytics_events add constraint site_analytics_events_kind_check
 check(private.valid_site_analytics_event(jsonb_build_object('type',event_type,'target',target)));
alter table public.site_analytics_events add constraint site_analytics_events_version_check check(consent_version in ('v1','v2'));

-- Backfill only currently retained events. Earlier purged history cannot be reconstructed.
insert into public.site_analytics_daily(day,event_type,target,device,total)
 select (v.created_at at time zone 'Europe/Istanbul')::date,e.event_type,e.target,v.device,count(*)
 from public.site_analytics_events e join public.site_analytics_events v on v.view_id=e.view_id and v.event_type='page_view'
 where e.consent_version='v2' and v.consent_version='v2'
 group by 1,2,3,4;

create function private.aggregate_site_analytics() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
declare v_day date;v_device text;
begin
 if new.consent_version<>'v2' then return new;end if;
 if new.event_type='page_view' then v_day:=(new.created_at at time zone 'Europe/Istanbul')::date;v_device:=new.device;
 else select (created_at at time zone 'Europe/Istanbul')::date,device into v_day,v_device
  from public.site_analytics_events where view_id=new.view_id and event_type='page_view' and consent_version='v2';end if;
 if v_day is not null then
  insert into public.site_analytics_daily(day,event_type,target,device,total) values(v_day,new.event_type,new.target,v_device,1)
   on conflict(day,event_type,target,device) do update set total=public.site_analytics_daily.total+1;
 end if;
 return new;
end $$;
revoke all on function private.aggregate_site_analytics() from public,anon,authenticated;
create trigger aggregate_site_analytics after insert on public.site_analytics_events for each row execute function private.aggregate_site_analytics();

create or replace function public.cleanup_site_analytics() returns void
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 delete from public.site_analytics_events where created_at<now()-interval '24 hours';
 delete from public.site_analytics_daily where day<(now() at time zone 'Europe/Istanbul')::date-29;
end $$;

create function public.record_site_analytics_v2(p_view_id uuid,p_device text,p_events jsonb) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
declare e jsonb;
begin
 if p_view_id is null or p_device is null or p_device not in ('mobile','desktop') or p_events is null
  or jsonb_typeof(p_events)<>'array' then raise exception 'INVALID_ANALYTICS';end if;
 if jsonb_array_length(p_events) not between 1 and 10 then raise exception 'INVALID_ANALYTICS';end if;
 for e in select value from jsonb_array_elements(p_events) loop
  if not private.valid_site_analytics_event(e) then raise exception 'INVALID_ANALYTICS';end if;
 end loop;
 perform public.cleanup_site_analytics();
 insert into public.site_analytics_events(view_id,event_type,target,device,consent_version) values(p_view_id,'page_view','',p_device,'v2') on conflict do nothing;
 if not exists(select 1 from public.site_analytics_events where view_id=p_view_id and event_type='page_view' and consent_version='v2') then raise exception 'INVALID_ANALYTICS';end if;
 for e in select value from jsonb_array_elements(p_events) loop
  insert into public.site_analytics_events(view_id,event_type,target,device,consent_version) values(p_view_id,e->>'type',e->>'target',p_device,'v2') on conflict do nothing;
 end loop;
end $$;
revoke all on function public.record_site_analytics_v2(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.record_site_analytics_v2(uuid,text,jsonb) to service_role;

create function public.site_analytics_report(p_days integer default 7) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare v_today date:=(now() at time zone 'Europe/Istanbul')::date;v_result jsonb;
begin
 if p_days is null or p_days not in (1,7,30) then raise exception 'INVALID_PERIOD';end if;
 with period as (select * from public.site_analytics_daily where day between v_today-p_days+1 and v_today),
 totals as (select event_type,target,sum(total)::bigint as n from period group by event_type,target),
 days as (select (v_today-p_days+1+i)::date as day from generate_series(0,p_days-1) i)
 select jsonb_build_object(
  'views',coalesce((select n from totals where event_type='page_view'),0),
  'applyClicks',coalesce((select n from totals where event_type='apply_click'),0),
  'mobile',coalesce((select sum(total) from period where event_type='page_view' and device='mobile'),0),
  'desktop',coalesce((select sum(total) from period where event_type='page_view' and device='desktop'),0),
  'sections',coalesce((select jsonb_object_agg(target,n) from totals where event_type='section_view'),'{}'::jsonb),
  'interactions',coalesce((select jsonb_object_agg(target,n) from totals where event_type='interaction'),'{}'::jsonb),
  'scrollDepths',coalesce((select jsonb_object_agg(target,n) from totals where event_type='scroll_depth'),'{}'::jsonb),
  'engagement',coalesce((select jsonb_object_agg(target,n) from totals where event_type='engagement'),'{}'::jsonb),
  'timeline',(select jsonb_agg(jsonb_build_object('day',d.day,'views',coalesce((select sum(total) from period where day=d.day and event_type='page_view'),0),'applyClicks',coalesce((select sum(total) from period where day=d.day and event_type='apply_click'),0)) order by d.day) from days d),
  'periodDays',p_days,'generatedAt',now()) into v_result;
 return v_result;
end $$;
revoke all on function public.site_analytics_report(integer) from public,anon,authenticated;
grant execute on function public.site_analytics_report(integer) to service_role;
notify pgrst,'reload schema';
