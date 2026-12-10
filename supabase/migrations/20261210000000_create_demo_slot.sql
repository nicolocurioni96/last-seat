create table public.appointment_slots (
  id integer primary key,
  claimed boolean not null default false
);

alter table public.appointment_slots enable row level security;
revoke all on public.appointment_slots from anon, authenticated;
grant select on public.appointment_slots to anon, authenticated;

create policy "Read the demo slot"
  on public.appointment_slots for select
  to anon, authenticated
  using (id = 1);

insert into public.appointment_slots (id) values (1);

create function public.claim_demo_slot()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.appointment_slots
  set claimed = true
  where id = 1 and not claimed;

  return found;
end;
$$;

revoke all on function public.claim_demo_slot() from public, anon, authenticated;
grant execute on function public.claim_demo_slot() to anon, authenticated;
