-- CareConnect schema. Run this in the Supabase SQL Editor for a new project.
create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  email text not null,
  role text not null check (role in ('elderly', 'family', 'volunteer', 'admin')),
  verified boolean not null default false,
  availability boolean not null default false,
  volunteer_details text,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  created_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null))
);

create table if not exists public.elderly_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'kn')),
  address text,
  emergency_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.family_members (
  id uuid primary key default gen_random_uuid(),
  elderly_id uuid not null references public.users(id) on delete cascade,
  family_id uuid references public.users(id) on delete cascade,
  invite_code text unique,
  created_at timestamptz not null default now(),
  constraint family_member_not_self check (family_id is null or family_id <> elderly_id)
);

create table if not exists public.volunteers (
  user_id uuid primary key references public.users(id) on delete cascade,
  details text,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.assistance_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.users(id) on delete cascade,
  volunteer_id uuid references public.users(id) on delete set null,
  request_type text not null check (request_type in ('Medicines', 'Groceries', 'Hospital visit', 'Transportation', 'Other', 'Emergency SOS')),
  description text not null check (char_length(description) between 1 and 1000),
  address text,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  priority text not null check (priority in ('Critical', 'High', 'Medium', 'Normal')),
  status text not null default 'Pending' check (status in ('Pending', 'Accepted', 'Volunteer Assigned', 'In Progress', 'Completed', 'Cancelled')),
  rejected_volunteer_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null))
);

create table if not exists public.medicine_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  medicine_name text not null check (char_length(medicine_name) between 1 and 100),
  dosage text not null check (char_length(dosage) between 1 and 100),
  reminder_time time not null,
  frequency text not null default 'Daily' check (frequency in ('Daily', 'Weekly')),
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null default 'update',
  message text not null check (char_length(message) between 1 and 500),
  read boolean not null default false,
  related_request_id uuid references public.assistance_requests(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.sos_alerts (
  id uuid primary key default gen_random_uuid(),
  elderly_id uuid not null references public.users(id) on delete cascade,
  message text not null default 'Emergency assistance requested' check (char_length(message) between 1 and 500),
  priority text not null default 'Critical' check (priority = 'Critical'),
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  status text not null default 'Active' check (status in ('Active', 'Accepted', 'Resolved')),
  accepted_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  check ((latitude is null) = (longitude is null))
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  request_id uuid references public.assistance_requests(id) on delete set null,
  volunteer_id uuid references public.users(id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  comments text check (comments is null or char_length(comments) <= 800),
  created_at timestamptz not null default now()
);

create index if not exists assistance_requests_status_idx on public.assistance_requests(status, created_at desc);
create index if not exists assistance_requests_requester_idx on public.assistance_requests(requester_id);
create index if not exists sos_alerts_status_idx on public.sos_alerts(status, created_at desc);
create index if not exists medicine_reminders_user_idx on public.medicine_reminders(user_id);
create index if not exists notifications_user_read_idx on public.notifications(user_id, read);
create index if not exists family_members_family_idx on public.family_members(family_id);
create index if not exists feedback_volunteer_idx on public.feedback(volunteer_id, created_at desc);

-- Role and relationship helpers run as the schema owner to avoid recursive RLS checks.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin') $$;

create or replace function public.is_linked_to(target_user uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.family_members f
    where (f.elderly_id = target_user and f.family_id = auth.uid())
       or (f.family_id = target_user and f.elderly_id = auth.uid())
  )
$$;

create or replace function public.is_verified_volunteer()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'volunteer' and u.verified and u.availability) $$;

create or replace function public.is_assigned_volunteer(target_user uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.assistance_requests r
    where r.volunteer_id = target_user
      and (r.requester_id = auth.uid() or public.is_linked_to(r.requester_id))
  )
$$;

create or replace function public.is_nearby_helper(target_lat double precision, target_lon double precision, radius_km double precision default 25)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.users u
    where u.id = auth.uid() and u.role = 'volunteer' and u.verified and u.availability
      and u.latitude is not null and target_lat is not null and target_lon is not null
      and 6371 * 2 * asin(sqrt(
        power(sin(radians(target_lat - u.latitude) / 2), 2)
        + cos(radians(u.latitude)) * cos(radians(target_lat))
        * power(sin(radians(target_lon - u.longitude) / 2), 2)
      )) <= radius_km
  )
$$;

create or replace function public.requester_directory()
returns table(id uuid, name text, role text, verified boolean, availability boolean, created_at timestamptz)
language sql stable security definer set search_path = public
as $$
  select distinct u.id, u.name, u.role, u.verified, u.availability, u.created_at
  from public.users u
  where u.role = 'elderly'
    and exists (select 1 from public.users caller where caller.id = auth.uid()
      and caller.role = 'volunteer' and caller.verified)
    and exists (
    select 1 from public.assistance_requests r
    where r.requester_id = u.id and (
      r.volunteer_id = auth.uid()
      or (public.is_verified_volunteer() and r.status = 'Pending'
        and not (auth.uid() = any(r.rejected_volunteer_ids))
        and public.is_nearby_helper(r.latitude, r.longitude, 25))
    )
  )
$$;

create or replace function public.nearby_volunteer_directory()
returns table(id uuid, name text, role text, verified boolean, availability boolean,
  latitude double precision, longitude double precision, created_at timestamptz)
language sql stable security definer set search_path = public
as $$
  select v.id, v.name, v.role, v.verified, v.availability,
    round(v.latitude::numeric, 2)::double precision, round(v.longitude::numeric, 2)::double precision, v.created_at
  from public.users v
  where v.role = 'volunteer' and v.verified and v.availability
    and v.latitude is not null and v.longitude is not null
    and exists (
      select 1 from public.users viewer
      where viewer.id = auth.uid() and viewer.role in ('elderly', 'family')
        and (
          (viewer.role = 'elderly' and viewer.latitude is not null
            and 6371 * 2 * asin(sqrt(
              power(sin(radians(viewer.latitude - v.latitude) / 2), 2)
              + cos(radians(v.latitude)) * cos(radians(viewer.latitude))
              * power(sin(radians(viewer.longitude - v.longitude) / 2), 2)
            )) <= 25)
          or (viewer.role = 'family' and (
            exists (
              select 1 from public.family_members f
              join public.users elderly on elderly.id = f.elderly_id
              where f.family_id = viewer.id and elderly.latitude is not null
                and 6371 * 2 * asin(sqrt(
                  power(sin(radians(elderly.latitude - v.latitude) / 2), 2)
                  + cos(radians(v.latitude)) * cos(radians(elderly.latitude))
                  * power(sin(radians(elderly.longitude - v.longitude) / 2), 2)
                )) <= 25
            )
            or (viewer.latitude is not null and not exists (
              select 1 from public.family_members f
              join public.users elderly on elderly.id = f.elderly_id
              where f.family_id = viewer.id and elderly.latitude is not null
            ) and 6371 * 2 * asin(sqrt(
              power(sin(radians(viewer.latitude - v.latitude) / 2), 2)
              + cos(radians(v.latitude)) * cos(radians(viewer.latitude))
              * power(sin(radians(viewer.longitude - v.longitude) / 2), 2)
            )) <= 25)
          ))
        )
    )
$$;

create or replace function public.assigned_volunteer_directory()
returns table(id uuid, name text, email text, role text, verified boolean, availability boolean, created_at timestamptz)
language sql stable security definer set search_path = public
as $$
  select distinct v.id, v.name, v.email, v.role, v.verified, v.availability, v.created_at
  from public.users v
  where v.role = 'volunteer' and exists (
    select 1 from public.assistance_requests r
    where r.volunteer_id = v.id
      and (r.requester_id = auth.uid() or public.is_linked_to(r.requester_id))
  )
$$;

create or replace function public.create_family_invite()
returns text language plpgsql security definer set search_path = public
as $$
declare new_code text;
begin
  if auth.uid() is null or not exists (select 1 from public.users where id = auth.uid() and role = 'elderly') then
    raise exception 'Only an elderly account can create a family invite';
  end if;
  update public.family_members set invite_code = null
    where elderly_id = auth.uid() and family_id is null;
  new_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into public.family_members(elderly_id, invite_code) values (auth.uid(), new_code);
  return new_code;
end
$$;

create or replace function public.link_family_member(invite_code_input text)
returns uuid language plpgsql security definer set search_path = public
as $$
declare elderly_account uuid;
begin
  if auth.uid() is null or not exists (select 1 from public.users where id = auth.uid() and role = 'family') then
    raise exception 'Only a family account can use an invite';
  end if;
  update public.family_members
    set family_id = auth.uid(), invite_code = null
    where invite_code = upper(trim(invite_code_input)) and family_id is null
    returning elderly_id into elderly_account;
  if elderly_account is null then raise exception 'Invite code is invalid or already used'; end if;
  return elderly_account;
end
$$;

create or replace function public.create_profile_for_new_auth_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare requested_role text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'elderly');
  if requested_role not in ('elderly', 'family', 'volunteer') then requested_role := 'elderly'; end if;
  insert into public.users(id, name, email, role, verified)
    values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), 'CareConnect member'),
      new.email, requested_role, requested_role <> 'volunteer')
    on conflict (id) do nothing;
  if requested_role = 'elderly' then insert into public.elderly_profiles(user_id) values(new.id) on conflict do nothing; end if;
  if requested_role = 'volunteer' then insert into public.volunteers(user_id) values(new.id) on conflict do nothing; end if;
  return new;
end
$$;

drop trigger if exists careconnect_auth_user_created on auth.users;
create trigger careconnect_auth_user_created after insert on auth.users
for each row execute procedure public.create_profile_for_new_auth_user();

create or replace function public.guard_user_role_changes()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() = old.id and not public.is_admin() then
    if new.role <> old.role then raise exception 'Account roles cannot be changed by the account owner'; end if;
    if new.verified <> old.verified then raise exception 'Only an admin can verify accounts'; end if;
    if new.email <> old.email then raise exception 'Email is managed by authentication'; end if;
  end if;
  return new;
end
$$;
drop trigger if exists careconnect_guard_user_roles on public.users;
create trigger careconnect_guard_user_roles before update on public.users
for each row execute procedure public.guard_user_role_changes();

create or replace function public.guard_request_updates()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if public.is_admin() then return new; end if;
  if exists (select 1 from public.users where id = auth.uid() and role = 'volunteer' and verified and availability) then
    if old.status = 'Pending' and old.volunteer_id is null
      and new.status = 'Volunteer Assigned' and new.volunteer_id = auth.uid()
      and new.requester_id = old.requester_id and new.request_type = old.request_type
      and new.description = old.description and new.address is not distinct from old.address
      and new.latitude is not distinct from old.latitude and new.longitude is not distinct from old.longitude
      and new.priority = old.priority and new.rejected_volunteer_ids = old.rejected_volunteer_ids
      and new.created_at = old.created_at then return new;
    end if;
    if old.volunteer_id = auth.uid() and new.volunteer_id = old.volunteer_id
      and ((old.status = 'Volunteer Assigned' and new.status = 'In Progress')
        or (old.status = 'In Progress' and new.status = 'Completed'))
      and new.requester_id = old.requester_id and new.request_type = old.request_type
      and new.description = old.description and new.address is not distinct from old.address
      and new.latitude is not distinct from old.latitude and new.longitude is not distinct from old.longitude
      and new.priority = old.priority and new.rejected_volunteer_ids = old.rejected_volunteer_ids
      and new.created_at = old.created_at then return new;
    end if;
    if old.status = 'Pending' and old.volunteer_id is null and new.status = old.status
      and new.volunteer_id is null and not (auth.uid() = any(old.rejected_volunteer_ids))
      and new.rejected_volunteer_ids = array_append(old.rejected_volunteer_ids, auth.uid())
      and new.requester_id = old.requester_id and new.request_type = old.request_type
      and new.description = old.description and new.address is not distinct from old.address
      and new.latitude is not distinct from old.latitude and new.longitude is not distinct from old.longitude
      and new.priority = old.priority and new.created_at = old.created_at then return new;
    end if;
  end if;
  raise exception 'Not authorized to update this request';
end
$$;
drop trigger if exists careconnect_guard_request_update on public.assistance_requests;
create trigger careconnect_guard_request_update before update on public.assistance_requests
for each row execute procedure public.guard_request_updates();

create or replace function public.guard_request_insert()
returns trigger language plpgsql security definer set search_path = public
as $$
declare requester_role text;
begin
  if public.is_admin() then return new; end if;
  if auth.uid() is null or not (new.requester_id = auth.uid() or public.is_linked_to(new.requester_id)) then
    raise exception 'Requests can only be created for yourself or a linked family member';
  end if;
  select role into requester_role from public.users where id = new.requester_id;
  if requester_role <> 'elderly' or new.status <> 'Pending' or new.volunteer_id is not null
    or cardinality(new.rejected_volunteer_ids) <> 0 then
    raise exception 'New requests must belong to an older adult and begin unassigned';
  end if;
  new.priority := case
    when new.request_type = 'Emergency SOS' then 'Critical'
    when new.request_type = 'Hospital visit' and new.description ~* '(^|[^a-z0-9])(urgent|emergency|asap)([^a-z0-9]|$)' then 'High'
    when new.request_type = 'Medicines' then 'Medium'
    else 'Normal'
  end;
  return new;
end
$$;
drop trigger if exists careconnect_guard_request_insert on public.assistance_requests;
create trigger careconnect_guard_request_insert before insert on public.assistance_requests
for each row execute procedure public.guard_request_insert();

create or replace function public.guard_sos_updates()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if public.is_admin() then return new; end if;
  if (auth.uid() = old.elderly_id or public.is_linked_to(old.elderly_id))
    and old.status in ('Active', 'Accepted') and new.elderly_id = old.elderly_id
    and new.message = old.message and new.priority = old.priority
    and new.latitude is not distinct from old.latitude and new.longitude is not distinct from old.longitude
    and new.accepted_by is not distinct from old.accepted_by
    and new.created_at = old.created_at and new.status = 'Resolved'
    and new.resolved_at is not null then return new;
  end if;
  if exists (select 1 from public.users where id = auth.uid() and role = 'volunteer' and verified and availability) then
    if old.status = 'Active' and new.status = 'Accepted' and new.accepted_by = auth.uid()
      and new.elderly_id = old.elderly_id and new.message = old.message
      and new.priority = old.priority and new.latitude is not distinct from old.latitude
      and new.longitude is not distinct from old.longitude and new.created_at = old.created_at
      and new.resolved_at is not distinct from old.resolved_at then return new; end if;
    if old.status = 'Accepted' and old.accepted_by = auth.uid() and new.status = 'Resolved'
      and new.accepted_by = old.accepted_by and new.elderly_id = old.elderly_id
      and new.message = old.message and new.priority = old.priority
      and new.latitude is not distinct from old.latitude and new.longitude is not distinct from old.longitude
      and new.created_at = old.created_at and new.resolved_at is not null then return new; end if;
  end if;
  raise exception 'Not authorized to update this SOS alert';
end
$$;
drop trigger if exists careconnect_guard_sos_update on public.sos_alerts;
create trigger careconnect_guard_sos_update before update on public.sos_alerts
for each row execute procedure public.guard_sos_updates();

create or replace function public.guard_sos_insert()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if public.is_admin() then return new; end if;
  if auth.uid() is null or not (new.elderly_id = auth.uid() or public.is_linked_to(new.elderly_id))
    or not exists (select 1 from public.users where id = new.elderly_id and role = 'elderly')
    or new.status <> 'Active' or new.priority <> 'Critical' or new.accepted_by is not null
    or new.resolved_at is not null then
    raise exception 'SOS alerts must be created for yourself or a linked older adult as active and critical';
  end if;
  return new;
end
$$;
drop trigger if exists careconnect_guard_sos_insert on public.sos_alerts;
create trigger careconnect_guard_sos_insert before insert on public.sos_alerts
for each row execute procedure public.guard_sos_insert();

create or replace function public.notify_on_sos()
returns trigger language plpgsql security definer set search_path = public
as $$
declare elder_name text;
begin
  select name into elder_name from public.users where id = new.elderly_id;
  insert into public.notifications(user_id, type, message)
    select family_id, 'sos', coalesce(elder_name, 'A family member') || ' needs urgent help.'
    from public.family_members where elderly_id = new.elderly_id and family_id is not null;
  insert into public.notifications(user_id, type, message)
    select id, 'sos', 'A community member needs urgent help.'
    from public.users where role = 'admin';
  return new;
end
$$;
drop trigger if exists careconnect_sos_notify on public.sos_alerts;
create trigger careconnect_sos_notify after insert on public.sos_alerts
for each row execute procedure public.notify_on_sos();

create or replace function public.validate_feedback_submission()
returns trigger language plpgsql security definer set search_path = public
as $$
declare service_request public.assistance_requests%rowtype;
begin
  if auth.uid() is null or new.user_id <> auth.uid() then
    raise exception 'Feedback must be submitted by the signed-in user';
  end if;
  if new.request_id is not null then
    select * into service_request from public.assistance_requests where id = new.request_id;
    if not found or service_request.status <> 'Completed'
      or (service_request.requester_id <> auth.uid() and not public.is_linked_to(service_request.requester_id)) then
      raise exception 'Feedback is only allowed for a completed request belonging to you or a linked family member';
    end if;
    if new.volunteer_id is distinct from service_request.volunteer_id then
      raise exception 'Feedback volunteer must match the completed request';
    end if;
  elsif new.volunteer_id is not null then
    raise exception 'A volunteer can only be rated through a completed request';
  end if;
  return new;
end
$$;
drop trigger if exists careconnect_validate_feedback on public.feedback;
create trigger careconnect_validate_feedback before insert on public.feedback
for each row execute procedure public.validate_feedback_submission();

alter table public.users enable row level security;
alter table public.elderly_profiles enable row level security;
alter table public.family_members enable row level security;
alter table public.volunteers enable row level security;
alter table public.assistance_requests enable row level security;
alter table public.medicine_reminders enable row level security;
alter table public.notifications enable row level security;
alter table public.sos_alerts enable row level security;
alter table public.feedback enable row level security;

drop policy if exists "users_read_self_linked_admin" on public.users;
create policy "users_read_self_linked_admin" on public.users for select to authenticated
using (id = auth.uid() or public.is_admin() or public.is_linked_to(id));
drop function if exists public.is_visible_requester(uuid);
drop policy if exists "users_update_self_admin" on public.users;
create policy "users_update_self_admin" on public.users for update to authenticated
using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

drop policy if exists "elder_profiles_owner_family_admin" on public.elderly_profiles;
create policy "elder_profiles_owner_family_admin" on public.elderly_profiles for all to authenticated
using (user_id = auth.uid() or public.is_linked_to(user_id) or public.is_admin())
with check (user_id = auth.uid() or public.is_linked_to(user_id) or public.is_admin());

drop policy if exists "family_members_read_linked" on public.family_members;
create policy "family_members_read_linked" on public.family_members for select to authenticated
using (elderly_id = auth.uid() or family_id = auth.uid() or public.is_admin());
drop policy if exists "family_members_create_invite" on public.family_members;
create policy "family_members_create_invite" on public.family_members for insert to authenticated
with check (elderly_id = auth.uid() and family_id is null and invite_code is not null
  and exists (select 1 from public.users where id = auth.uid() and role = 'elderly'));

drop policy if exists "volunteers_read_owner_admin" on public.volunteers;
create policy "volunteers_read_owner_admin" on public.volunteers for select to authenticated
using (user_id = auth.uid() or public.is_admin() or public.is_assigned_volunteer(user_id));
drop policy if exists "volunteers_create_owner" on public.volunteers;
create policy "volunteers_create_owner" on public.volunteers for insert to authenticated
with check (user_id = auth.uid() and verification_status = 'pending'
  and exists(select 1 from public.users where id = auth.uid() and role = 'volunteer'));
drop policy if exists "volunteers_update_owner_admin" on public.volunteers;
create policy "volunteers_update_owner_admin" on public.volunteers for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check ((user_id = auth.uid() and verification_status = 'pending') or public.is_admin());

drop policy if exists "requests_read_owner_family_admin_nearby" on public.assistance_requests;
create policy "requests_read_owner_family_admin_nearby" on public.assistance_requests for select to authenticated
using (
  requester_id = auth.uid() or public.is_linked_to(requester_id) or public.is_admin()
  or volunteer_id = auth.uid()
  or (status = 'Pending' and not (auth.uid() = any(rejected_volunteer_ids))
      and public.is_nearby_helper(latitude, longitude, 25))
);
drop policy if exists "requests_create_owner_or_linked" on public.assistance_requests;
create policy "requests_create_owner_or_linked" on public.assistance_requests for insert to authenticated
with check (requester_id = auth.uid() or public.is_linked_to(requester_id));
drop policy if exists "requests_update_authorized" on public.assistance_requests;
create policy "requests_update_authorized" on public.assistance_requests for update to authenticated
using (requester_id = auth.uid() or public.is_linked_to(requester_id) or public.is_admin()
  or volunteer_id = auth.uid() or (status = 'Pending' and public.is_nearby_helper(latitude, longitude, 25)))
with check (requester_id = auth.uid() or public.is_linked_to(requester_id) or public.is_admin()
  or (public.is_verified_volunteer() and (volunteer_id = auth.uid() or auth.uid() = any(rejected_volunteer_ids))));

drop policy if exists "reminders_owner_family_admin" on public.medicine_reminders;
create policy "reminders_owner_family_admin" on public.medicine_reminders for all to authenticated
using (user_id = auth.uid() or public.is_linked_to(user_id) or public.is_admin())
with check (user_id = auth.uid() or public.is_linked_to(user_id) or public.is_admin());

drop policy if exists "notifications_read_owner_admin" on public.notifications;
create policy "notifications_read_owner_admin" on public.notifications for select to authenticated
using (user_id = auth.uid() or public.is_admin());
drop policy if exists "notifications_update_owner_admin" on public.notifications;
create policy "notifications_update_owner_admin" on public.notifications for update to authenticated
using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "sos_read_owner_family_admin_nearby" on public.sos_alerts;
create policy "sos_read_owner_family_admin_nearby" on public.sos_alerts for select to authenticated
using (elderly_id = auth.uid() or public.is_linked_to(elderly_id) or public.is_admin()
  or accepted_by = auth.uid() or public.is_nearby_helper(latitude, longitude, 25));
drop policy if exists "sos_create_owner_or_linked" on public.sos_alerts;
create policy "sos_create_owner_or_linked" on public.sos_alerts for insert to authenticated
with check (elderly_id = auth.uid() or public.is_linked_to(elderly_id));
drop policy if exists "sos_update_authorized" on public.sos_alerts;
create policy "sos_update_authorized" on public.sos_alerts for update to authenticated
using (elderly_id = auth.uid() or public.is_linked_to(elderly_id) or public.is_admin()
  or accepted_by = auth.uid() or public.is_nearby_helper(latitude, longitude, 25))
with check (elderly_id = auth.uid() or public.is_linked_to(elderly_id) or public.is_admin()
  or accepted_by = auth.uid() or public.is_nearby_helper(latitude, longitude, 25));

drop policy if exists "feedback_read_owner_admin" on public.feedback;
create policy "feedback_read_owner_admin" on public.feedback for select to authenticated
using (user_id = auth.uid() or public.is_admin() or volunteer_id = auth.uid());
drop policy if exists "feedback_create_owner" on public.feedback;
create policy "feedback_create_owner" on public.feedback for insert to authenticated
with check (user_id = auth.uid());

grant execute on function public.create_family_invite() to authenticated;
grant execute on function public.link_family_member(text) to authenticated;

revoke all on function public.create_family_invite() from public, anon;
revoke all on function public.link_family_member(text) from public, anon;
revoke all on function public.create_profile_for_new_auth_user() from public, anon, authenticated;
revoke all on function public.guard_user_role_changes() from public, anon, authenticated;
revoke all on function public.guard_request_updates() from public, anon, authenticated;
revoke all on function public.guard_request_insert() from public, anon, authenticated;
revoke all on function public.guard_sos_updates() from public, anon, authenticated;
revoke all on function public.guard_sos_insert() from public, anon, authenticated;
revoke all on function public.notify_on_sos() from public, anon, authenticated;
revoke all on function public.validate_feedback_submission() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_linked_to(uuid) from public, anon;
revoke all on function public.is_verified_volunteer() from public, anon;
revoke all on function public.is_nearby_helper(double precision, double precision, double precision) from public, anon;
revoke all on function public.is_assigned_volunteer(uuid) from public, anon;
revoke all on function public.requester_directory() from public, anon;
revoke all on function public.nearby_volunteer_directory() from public, anon;
revoke all on function public.assigned_volunteer_directory() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_linked_to(uuid) to authenticated;
grant execute on function public.is_verified_volunteer() to authenticated;
grant execute on function public.is_nearby_helper(double precision, double precision, double precision) to authenticated;
grant execute on function public.is_assigned_volunteer(uuid) to authenticated;
grant execute on function public.requester_directory() to authenticated;
grant execute on function public.nearby_volunteer_directory() to authenticated;
grant execute on function public.assigned_volunteer_directory() to authenticated;

grant select, insert, update, delete on public.users, public.elderly_profiles, public.family_members,
  public.volunteers, public.assistance_requests, public.medicine_reminders, public.notifications,
  public.sos_alerts, public.feedback to authenticated;
