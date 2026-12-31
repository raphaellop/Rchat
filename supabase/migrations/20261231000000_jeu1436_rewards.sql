-- Jeu1436 / Rchat Pile: one RP per personal record, capped at 2 RP per rolling 24 hours.
create table if not exists public.rchat_pile_records(user_id uuid primary key references auth.users(id) on delete cascade,best_score integer not null default 0 check(best_score between 0 and 100000),best_height integer not null default 0 check(best_height between 0 and 10000),best_combo integer not null default 0 check(best_combo between 0 and 10000),updated_at timestamptz not null default now());
create table if not exists public.rchat_pile_points_ledger(id bigint generated always as identity primary key,user_id uuid not null references auth.users(id) on delete cascade,run_id text not null check(char_length(run_id) between 8 and 100),score integer not null check(score between 1 and 100000),points integer not null default 1 check(points=1),created_at timestamptz not null default now(),unique(user_id,run_id));
create index if not exists rchat_pile_points_ledger_user_date_idx on public.rchat_pile_points_ledger(user_id,created_at desc);
alter table public.rchat_pile_records enable row level security;alter table public.rchat_pile_points_ledger enable row level security;
revoke all on table public.rchat_pile_records,public.rchat_pile_points_ledger from public,anon,authenticated;
create or replace function public.rchat_pile_submit_record(p_score integer,p_height integer,p_best_combo integer,p_run_id text) returns jsonb language plpgsql security definer set search_path='' as $function$
declare v_uid uuid:=auth.uid();v_best integer:=0;v_balance integer:=0;v_daily_points integer:=0;v_new_record boolean:=false;v_awarded integer:=0;
begin
if v_uid is null then raise exception 'authentication_required';end if;
if not private.rchat3_can_access_app() then raise exception 'rchat_access_required';end if;
if p_score is null or p_score<1 or p_score>100000 or p_height is null or p_height<1 or p_height>10000 or p_score>p_height*300 or p_best_combo is null or p_best_combo<0 or p_best_combo>10000 or p_run_id is null or char_length(p_run_id)<8 or char_length(p_run_id)>100 then raise exception 'invalid_score_payload';end if;
perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text,1436));
if exists(select 1 from public.rchat_pile_points_ledger where user_id=v_uid and run_id=p_run_id) then select coalesce(points_balance,0) into v_balance from public.rchat_chess_scores where user_id=v_uid;select best_score into v_best from public.rchat_pile_records where user_id=v_uid;return jsonb_build_object('ok',true,'new_record',false,'awarded',false,'duplicate',true,'best_score',coalesce(v_best,0),'points_awarded',0,'points_balance',coalesce(v_balance,0));end if;
select best_score into v_best from public.rchat_pile_records where user_id=v_uid for update;
if not found then insert into public.rchat_pile_records(user_id,best_score,best_height,best_combo) values(v_uid,p_score,p_height,p_best_combo);v_new_record:=true;
elsif p_score>v_best then update public.rchat_pile_records set best_score=p_score,best_height=greatest(best_height,p_height),best_combo=greatest(best_combo,p_best_combo),updated_at=now() where user_id=v_uid;v_new_record:=true;end if;
if v_new_record then select coalesce(sum(points),0)::integer into v_daily_points from public.rchat_pile_points_ledger where user_id=v_uid and created_at>=now()-interval '24 hours';
if v_daily_points<2 then insert into public.rchat_pile_points_ledger(user_id,run_id,score,points) values(v_uid,p_run_id,p_score,1) on conflict(user_id,run_id) do nothing;get diagnostics v_awarded=row_count;
if v_awarded=1 then insert into public.rchat_chess_scores(user_id,points_balance,points_total,wins,losses,draws,updated_at) values(v_uid,1,1,0,0,0,now()) on conflict(user_id) do update set points_balance=public.rchat_chess_scores.points_balance+1,points_total=public.rchat_chess_scores.points_total+1,updated_at=now();end if;end if;end if;
select coalesce(points_balance,0) into v_balance from public.rchat_chess_scores where user_id=v_uid;select best_score into v_best from public.rchat_pile_records where user_id=v_uid;
return jsonb_build_object('ok',true,'new_record',v_new_record,'awarded',v_awarded=1,'duplicate',false,'best_score',coalesce(v_best,0),'points_awarded',v_awarded,'daily_cap_reached',v_new_record and v_awarded=0,'points_balance',coalesce(v_balance,0));
end;$function$;
revoke all on function public.rchat_pile_submit_record(integer,integer,integer,text) from public,anon;grant execute on function public.rchat_pile_submit_record(integer,integer,integer,text) to authenticated;
create or replace function public.rchat_pile_get_stats() returns jsonb language plpgsql security definer set search_path='' as $function$
declare v_uid uuid:=auth.uid();v_record integer:=0;v_balance integer:=0;
begin if v_uid is null then raise exception 'authentication_required';end if;if not private.rchat3_can_access_app() then raise exception 'rchat_access_required';end if;select best_score into v_record from public.rchat_pile_records where user_id=v_uid;select points_balance into v_balance from public.rchat_chess_scores where user_id=v_uid;return jsonb_build_object('best_score',coalesce(v_record,0),'points_balance',coalesce(v_balance,0));end;$function$;
revoke all on function public.rchat_pile_get_stats() from public,anon;grant execute on function public.rchat_pile_get_stats() to authenticated;
