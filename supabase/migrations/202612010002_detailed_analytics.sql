-- Read-only reporting over the existing v2 data. No new tracking or retention.
begin;
create function public.site_analytics_detailed_report(p_days integer default 7,p_device text default 'all') returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_today date:=(now() at time zone 'Europe/Istanbul')::date;
 v_start date; v_end date; v_snapshot jsonb; v_current jsonb; v_previous jsonb:=null;
 v_timeline jsonb; v_devices jsonb; v_hourly jsonb; v_first date; i integer;
begin
 if p_days is null or p_days not in (1,7,14,30) then raise exception 'INVALID_PERIOD';end if;
 if p_device is null or p_device not in ('all','mobile','desktop') then raise exception 'INVALID_DEVICE';end if;
 for i in 0..case when p_days=30 then 0 else 1 end loop
  v_end:=v_today-i*p_days;v_start:=v_end-p_days+1;
  with period as (select * from public.site_analytics_daily where day between v_start and v_end and (p_device='all' or device=p_device)),
  totals as (select event_type,target,sum(total)::bigint n from period group by event_type,target)
  select jsonb_build_object(
   'views',coalesce((select n from totals where event_type='page_view'),0),
   'applyClicks',coalesce((select n from totals where event_type='apply_click'),0),
   'mobile',coalesce((select sum(total) from period where event_type='page_view' and device='mobile'),0),
   'desktop',coalesce((select sum(total) from period where event_type='page_view' and device='desktop'),0),
   'sections',coalesce((select jsonb_object_agg(target,n) from totals where event_type='section_view'),'{}'::jsonb),
   'interactions',coalesce((select jsonb_object_agg(target,n) from totals where event_type='interaction'),'{}'::jsonb),
   'scrollDepths',coalesce((select jsonb_object_agg(target,n) from totals where event_type='scroll_depth'),'{}'::jsonb),
   'engagement',coalesce((select jsonb_object_agg(target,n) from totals where event_type='engagement'),'{}'::jsonb)
  ) into v_snapshot;
  if i=0 then v_current:=v_snapshot;else v_previous:=v_snapshot;end if;
 end loop;
 v_start:=v_today-p_days+1;
 with period as (select * from public.site_analytics_daily where day between v_start and v_today and (p_device='all' or device=p_device)),
 days as (select v_start+n as day from generate_series(0,p_days-1) n),
 totals as (select day,
  coalesce(sum(total) filter(where event_type='page_view'),0) as views,
  coalesce(sum(total) filter(where event_type='apply_click'),0) as clicks,
  coalesce(sum(total) filter(where event_type='engagement' and target='30'),0) as engaged,
  coalesce(sum(total) filter(where event_type='scroll_depth' and target='75'),0) as deep,
  coalesce(sum(total) filter(where event_type='interaction'),0) as actions,
  coalesce(sum(total) filter(where event_type='page_view' and device='mobile'),0) as mobile,
  coalesce(sum(total) filter(where event_type='page_view' and device='desktop'),0) as desktop
  from period group by day)
 select jsonb_agg(jsonb_build_object('day',d.day,'views',coalesce(t.views,0),'applyClicks',coalesce(t.clicks,0),
  'engaged30',coalesce(t.engaged,0),'scroll75',coalesce(t.deep,0),'interactions',coalesce(t.actions,0),
  'mobile',coalesce(t.mobile,0),'desktop',coalesce(t.desktop,0)) order by d.day)
 into v_timeline from days d left join totals t using(day);

 with totals as (select device,
  coalesce(sum(total) filter(where event_type='page_view'),0) as views,
  coalesce(sum(total) filter(where event_type='apply_click'),0) as clicks,
  coalesce(sum(total) filter(where event_type='engagement' and target='30'),0) as engaged,
  coalesce(sum(total) filter(where event_type='scroll_depth' and target='75'),0) as deep,
  coalesce(sum(total) filter(where event_type='interaction'),0) as actions
  from public.site_analytics_daily where day between v_start and v_today and (p_device='all' or device=p_device) group by device)
 select jsonb_agg(jsonb_build_object('device',d.device,'views',coalesce(t.views,0),'applyClicks',coalesce(t.clicks,0),
  'engaged30',coalesce(t.engaged,0),'scroll75',coalesce(t.deep,0),'interactions',coalesce(t.actions,0)) order by d.device)
 into v_devices from (values('mobile'),('desktop')) d(device) left join totals t using(device);

 with hours as (select n as hour from generate_series(0,23) n),
 totals as (select extract(hour from created_at at time zone 'Europe/Istanbul')::integer as hour,count(*) as views
  from public.site_analytics_events where consent_version='v2' and event_type='page_view'
  and created_at>=v_today::timestamp at time zone 'Europe/Istanbul'
  and created_at<(v_today+1)::timestamp at time zone 'Europe/Istanbul'
  and (p_device='all' or device=p_device) group by 1)
 select jsonb_agg(jsonb_build_object('hour',h.hour,'views',coalesce(t.views,0)) order by h.hour)
 into v_hourly from hours h left join totals t using(hour);

 select min(day) into v_first from public.site_analytics_daily where event_type='page_view' and (p_device='all' or device=p_device);
 return v_current||jsonb_build_object('previous',v_previous,'timeline',v_timeline,'deviceBreakdown',v_devices,'hourly',v_hourly,
  'range',jsonb_build_object('start',v_start,'end',v_today),
  'previousRange',case when p_days=30 then null else jsonb_build_object('start',v_start-p_days,'end',v_start-1) end,
  'availableSince',v_first,'periodDays',p_days,'device',p_device,'generatedAt',now());
end $$;
revoke all on function public.site_analytics_detailed_report(integer,text) from public,anon,authenticated;
grant execute on function public.site_analytics_detailed_report(integer,text) to service_role;
notify pgrst,'reload schema';
commit;
