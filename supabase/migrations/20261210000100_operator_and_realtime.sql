create schema if not exists last_seat_private;

create table last_seat_private.operators (
  user_id uuid primary key references auth.users (id) on delete cascade
);

revoke all on schema last_seat_private from public, anon, authenticated;
revoke all on last_seat_private.operators from public, anon, authenticated;

create function public.reopen_demo_slot()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from last_seat_private.operators where user_id = auth.uid()
  ) then
    raise exception 'Operator access required' using errcode = '42501';
  end if;

  update public.appointment_slots
  set claimed = false
  where id = 1 and claimed;

  return found;
end;
$$;

revoke all on function public.reopen_demo_slot() from public, anon, authenticated;
grant execute on function public.reopen_demo_slot() to authenticated;

alter publication supabase_realtime add table public.appointment_slots;
