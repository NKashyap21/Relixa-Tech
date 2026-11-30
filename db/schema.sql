-- Apply once to a dedicated Supabase project as its database owner.
begin;
create schema if not exists relixa_private;
revoke all on schema relixa_private from public, anon, authenticated;
create table relixa_private.enquiries (
 reference uuid primary key default gen_random_uuid(),
 request_id uuid unique not null,
 fingerprint text not null,
 actor text not null,
 email_key text not null,
 details jsonb not null,
 created_at timestamptz not null default now(),
 consent_version text not null default 'enquiry-v1',
 status text not null default 'new' check(status in ('new','contacted','qualified','closed'))
);
create index on relixa_private.enquiries(actor,created_at);
create index on relixa_private.enquiries(email_key,created_at);
alter table relixa_private.enquiries enable row level security;
create table relixa_private.notifications (
 lead uuid references relixa_private.enquiries on delete cascade,
 audience text check(audience in ('sales','customer')),
 sent_at timestamptz,
 primary key(lead,audience)
);
alter table relixa_private.notifications enable row level security;
create function public.relixa_submit(p_id uuid,p_hash text,p_actor text,p_email text,p_data jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare rec relixa_private.enquiries%rowtype;
begin
 perform pg_advisory_xact_lock(hashtextextended('request:'||p_id::text,0));
 select * into rec from relixa_private.enquiries where request_id=p_id;
 if found then
  if rec.fingerprint<>p_hash then raise exception 'conflict'; end if;
  return rec.reference;
 end if;
 perform pg_advisory_xact_lock(hashtextextended('ip:'||p_actor,0));
 perform pg_advisory_xact_lock(hashtextextended('email:'||p_email,0));
 if (select count(*) from relixa_private.enquiries where actor=p_actor and created_at>now()-interval '1 hour')>=5
 or (select count(*) from relixa_private.enquiries where email_key=p_email and created_at>now()-interval '1 hour')>=3 then
 raise exception 'rate_limited'; end if;
 insert into relixa_private.enquiries(request_id,fingerprint,actor,email_key,details)
 values(p_id,p_hash,p_actor,p_email,p_data) returning * into rec;
 insert into relixa_private.notifications values(rec.reference,'sales',null),(rec.reference,'customer',null);
 return rec.reference;
end $$;
create function public.relixa_pending(p_lead uuid default null)
returns table(lead uuid,audience text,email text) language sql security definer set search_path='' as $$
 select n.lead,n.audience,e.details->>'email' from relixa_private.notifications n
 join relixa_private.enquiries e on e.reference=n.lead
 where n.sent_at is null and (p_lead is null or n.lead=p_lead)
 and e.created_at>now()-interval '23 hours' order by e.created_at limit 16;
$$;
create function public.relixa_sent(p_lead uuid,p_audience text)
returns void language sql security definer set search_path='' as $$
 update relixa_private.notifications set sent_at=now() where lead=p_lead and audience=p_audience;
$$;
revoke all on function public.relixa_submit(uuid,text,text,text,jsonb),public.relixa_pending(uuid),public.relixa_sent(uuid,text) from public,anon,authenticated;
grant execute on function public.relixa_submit(uuid,text,text,text,jsonb),public.relixa_pending(uuid),public.relixa_sent(uuid,text) to service_role;
commit;
