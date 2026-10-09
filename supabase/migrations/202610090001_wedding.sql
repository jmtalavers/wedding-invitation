-- Run once in the Supabase SQL editor. No public table access is granted.
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(guest_name) between 1 and 150),
  token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  max_guests integer not null default 1 check (max_guests between 1 and 30),
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null unique references public.invitations(id) on delete cascade,
  attending boolean not null,
  attendee_count integer not null check ((attending and attendee_count between 1 and 30) or (not attending and attendee_count = 0)),
  dietary_restrictions text not null default '' check (char_length(dietary_restrictions) <= 1000),
  message text not null default '' check (char_length(message) <= 2000),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.rate_limits (key text primary key, window_start timestamptz not null, hits integer not null);
create index invitations_created_at_idx on public.invitations(created_at desc);
create index rate_limits_window_idx on public.rate_limits(window_start);
alter table public.invitations enable row level security;
alter table public.rsvp_responses enable row level security;
alter table public.rate_limits enable row level security;
revoke all on public.invitations, public.rsvp_responses, public.rate_limits from anon, authenticated;
grant all on public.invitations, public.rsvp_responses, public.rate_limits to service_role;
-- Intentionally no anon/authenticated RLS policies. Access is through authorized server code.

create function public.consume_rate_limit(p_key text, p_limit integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  delete from public.rate_limits where window_start < now() - interval '1 day';
  insert into public.rate_limits(key, window_start, hits) values(p_key, now(), 1)
  on conflict(key) do update set
    hits = case when public.rate_limits.window_start < now() - interval '1 minute' then 1 else public.rate_limits.hits + 1 end,
    window_start = case when public.rate_limits.window_start < now() - interval '1 minute' then now() else public.rate_limits.window_start end
  returning hits into n;
  return n <= p_limit;
end; $$;

create function public.submit_rsvp(p_token_hash text, p_attending boolean, p_count integer, p_dietary text, p_message text, p_deadline timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
declare invitation public.invitations%rowtype;
begin
  select * into invitation from public.invitations where token_hash = p_token_hash for update;
  if not found or not invitation.is_active or (invitation.expires_at is not null and invitation.expires_at <= now()) then raise exception 'invitation_invalid'; end if;
  if now() > p_deadline then raise exception 'deadline_passed'; end if;
  if p_count < 0 or (p_attending and (p_count < 1 or p_count > invitation.max_guests)) or (not p_attending and p_count <> 0) then raise exception 'guest_limit'; end if;
  insert into public.rsvp_responses(invitation_id, attending, attendee_count, dietary_restrictions, message)
  values(invitation.id, p_attending, p_count, p_dietary, p_message)
  on conflict(invitation_id) do update set attending=excluded.attending, attendee_count=excluded.attendee_count, dietary_restrictions=excluded.dietary_restrictions, message=excluded.message, updated_at=now();
end; $$;

-- Changing an allowance is atomic with RSVP submission, preserving a valid guest count.
create function public.update_invitation(p_id uuid, p_max_guests integer, p_is_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare existing_count integer;
begin
  perform id from public.invitations where id = p_id for update;
  if not found then raise exception 'invitation_invalid'; end if;
  select attendee_count into existing_count from public.rsvp_responses where invitation_id = p_id;
  if existing_count > p_max_guests then raise exception 'allowance_below_response'; end if;
  update public.invitations set max_guests = p_max_guests, is_active = p_is_active where id = p_id;
end; $$;

revoke all on function public.submit_rsvp(text,boolean,integer,text,text,timestamptz) from public, anon, authenticated;
revoke all on function public.consume_rate_limit(text,integer) from public, anon, authenticated;
revoke all on function public.update_invitation(uuid,integer,boolean) from public, anon, authenticated;
grant execute on function public.submit_rsvp(text,boolean,integer,text,text,timestamptz) to service_role;
grant execute on function public.consume_rate_limit(text,integer) to service_role;
grant execute on function public.update_invitation(uuid,integer,boolean) to service_role;
