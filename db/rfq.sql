-- Optional migration for the private RFQ intake. Apply after schema.sql.
begin;
create table relixa_private.rfq_quarantine (
  lead uuid primary key references relixa_private.enquiries(reference) on delete cascade,
  original_name text not null,
  document bytea not null check(octet_length(document) between 1 and 2097152)
);
alter table relixa_private.rfq_quarantine enable row level security;
revoke all on relixa_private.rfq_quarantine from public, anon, authenticated;
create function public.relixa_submit_rfq(p_id uuid,p_hash text,p_actor text,p_email text,p_data jsonb,p_name text,p_file text)
returns uuid language plpgsql security definer set search_path='' as $$
declare ref uuid;
begin
  ref := public.relixa_submit(p_id,p_hash,p_actor,p_email,p_data);
  insert into relixa_private.rfq_quarantine(lead,original_name,document)
    values(ref,p_name,decode(p_file,'base64')) on conflict(lead) do nothing;
  return ref;
end $$;
revoke all on function public.relixa_submit_rfq(uuid,text,text,text,jsonb,text,text) from public,anon,authenticated;
grant execute on function public.relixa_submit_rfq(uuid,text,text,text,jsonb,text,text) to service_role;
commit;
