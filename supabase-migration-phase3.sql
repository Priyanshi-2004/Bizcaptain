-- ============================================================
-- BizCaptain Phase 3 Migration
-- Run this in Supabase SQL Editor AFTER the base schema
-- ============================================================

-- ── 1. Add invitation fields to business_members ────────────
alter table public.business_members
  add column if not exists status       text default 'active' check (status in ('pending','active','rejected')),
  add column if not exists invite_token text unique,
  add column if not exists invite_email text,
  add column if not exists invite_expires_at timestamptz;

-- ── 2. Platform admins ──────────────────────────────────────
create table if not exists public.platform_admins (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid unique not null references auth.users(id) on delete cascade,
  created_at timestamptz default now() not null
);
alter table public.platform_admins enable row level security;
-- Only service role can manage platform admins (no anon/user access)
create policy "platform_admins_own" on public.platform_admins
  for select using (auth.uid() = user_id);

-- ── 3. Plans ────────────────────────────────────────────────
create table if not exists public.plans (
  id                  uuid primary key default uuid_generate_v4(),
  name                text unique not null,  -- 'free','starter','growth'
  display_name        text not null,
  price_monthly       numeric(10,2) default 0,
  max_products        integer default 10,
  max_customers       integer default 50,
  max_enquiries       integer default 100,
  max_orders          integer default 50,
  max_team_members    integer default 1,
  max_businesses      integer default 1,
  features            jsonb default '[]',
  is_active           boolean default true,
  sort_order          integer default 0,
  created_at          timestamptz default now() not null
);
alter table public.plans enable row level security;
create policy "plans_public_read" on public.plans
  for select using (true);

-- Seed default plans
insert into public.plans (name, display_name, price_monthly, max_products, max_customers, max_enquiries, max_orders, max_team_members, max_businesses, features, sort_order)
values
  ('free',    'Free',    0,    10,  50,   100,  50,  1, 1, '["Business profile","Product catalogue","Basic enquiries","QR code"]', 0),
  ('starter', 'Starter', 499,  50,  200,  500,  200, 3, 1, '["Everything in Free","Customer management","Order management","Basic analytics","Team members (3)"]', 1),
  ('growth',  'Growth',  999, 500, 2000, 5000, 2000, 10, 3, '["Everything in Starter","Advanced analytics","Multiple businesses","Team members (10)","Priority support"]', 2)
on conflict (name) do nothing;

-- ── 4. Subscriptions ────────────────────────────────────────
create table if not exists public.subscriptions (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid unique not null references public.businesses(id) on delete cascade,
  plan_id         uuid not null references public.plans(id),
  status          text default 'active' check (status in ('active','cancelled','past_due','trialing')),
  trial_ends_at   timestamptz,
  current_period_start timestamptz default now(),
  current_period_end   timestamptz default (now() + interval '30 days'),
  cancel_at_period_end boolean default false,
  assigned_by     uuid references auth.users(id),
  created_at      timestamptz default now() not null,
  updated_at      timestamptz default now() not null
);
alter table public.subscriptions enable row level security;

-- Business owner can read their own subscription
create policy "subscriptions_owner_read" on public.subscriptions
  for select using (
    exists (select 1 from public.businesses where id = subscriptions.business_id and owner_id = auth.uid())
  );

-- ── 5. Usage records ────────────────────────────────────────
create table if not exists public.usage_records (
  id           uuid primary key default uuid_generate_v4(),
  business_id  uuid not null references public.businesses(id) on delete cascade,
  metric       text not null,  -- 'products','customers','orders','enquiries','team_members'
  value        integer not null default 0,
  recorded_at  timestamptz default now() not null
);
alter table public.usage_records enable row level security;
create policy "usage_owner_read" on public.usage_records
  for select using (
    exists (select 1 from public.businesses where id = usage_records.business_id and owner_id = auth.uid())
  );

-- ── 6. Auto-assign free plan on business creation ───────────
create or replace function public.assign_free_plan()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_plan_id uuid;
begin
  select id into v_plan_id from public.plans where name = 'free' limit 1;
  if v_plan_id is not null then
    insert into public.subscriptions (business_id, plan_id, status)
    values (new.id, v_plan_id, 'active')
    on conflict (business_id) do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists on_business_created on public.businesses;
create trigger on_business_created
  after insert on public.businesses
  for each row execute procedure public.assign_free_plan();

-- ── 7. Auto-create owner membership on business creation ────
create or replace function public.create_owner_membership()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.business_members (business_id, user_id, role, status)
  values (new.id, new.owner_id, 'owner', 'active')
  on conflict (business_id, user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_business_created_membership on public.businesses;
create trigger on_business_created_membership
  after insert on public.businesses
  for each row execute procedure public.create_owner_membership();

-- ── 8. Helper: get_my_business_ids (security definer) ───────
create or replace function public.get_my_business_ids()
returns setof uuid language sql security definer stable as $$
  select business_id from public.business_members
  where user_id = auth.uid() and status = 'active'
$$;

-- Helper: get user role in a business
create or replace function public.my_role_in_business(p_business_id uuid)
returns text language sql security definer stable as $$
  select role from public.business_members
  where business_id = p_business_id and user_id = auth.uid() and status = 'active'
  limit 1
$$;

-- Helper: check if user is platform admin
create or replace function public.is_platform_admin()
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.platform_admins where user_id = auth.uid())
$$;

-- ── 9. Update RLS to support team members ───────────────────

-- Drop old owner-only policies
drop policy if exists "products_owner"      on public.products;
drop policy if exists "customers_owner"     on public.customers;
drop policy if exists "enquiries_owner"     on public.enquiries;
drop policy if exists "enquiry_notes_owner" on public.enquiry_notes;
drop policy if exists "orders_owner"        on public.orders;
drop policy if exists "order_items_owner"   on public.order_items;
drop policy if exists "settings_owner"      on public.business_settings;
drop policy if exists "businesses_owner"    on public.businesses;
drop policy if exists "businesses_member_read" on public.businesses;
drop policy if exists "members_access"      on public.business_members;

-- Businesses: owner full access + members can read
create policy "businesses_owner_all" on public.businesses
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "businesses_member_read" on public.businesses
  for select using (id in (select public.get_my_business_ids()));

-- Business members: owner manages, members read own row
create policy "members_owner_all" on public.business_members
  for all using (
    exists (select 1 from public.businesses where id = business_members.business_id and owner_id = auth.uid())
  );
create policy "members_read_own" on public.business_members
  for select using (user_id = auth.uid());

-- Products: owner+admin+manager full, staff read
create policy "products_member_read" on public.products
  for select using (business_id in (select public.get_my_business_ids()));

create policy "products_member_write" on public.products
  for all using (
    public.my_role_in_business(business_id) in ('owner','admin','manager')
  ) with check (
    public.my_role_in_business(business_id) in ('owner','admin','manager')
  );

-- Customers: owner+admin+manager full, staff read
create policy "customers_member_read" on public.customers
  for select using (business_id in (select public.get_my_business_ids()));

create policy "customers_member_write" on public.customers
  for all using (
    public.my_role_in_business(business_id) in ('owner','admin','manager')
  ) with check (
    public.my_role_in_business(business_id) in ('owner','admin','manager')
  );

-- Enquiries: all members read, manager+ can update, public can insert on published businesses
create policy "enquiries_member_read" on public.enquiries
  for select using (business_id in (select public.get_my_business_ids()));

create policy "enquiries_member_write" on public.enquiries
  for update using (
    public.my_role_in_business(business_id) in ('owner','admin','manager')
  );

create policy "enquiries_member_delete" on public.enquiries
  for delete using (
    public.my_role_in_business(business_id) in ('owner','admin')
  );

-- Public enquiry insert (store visitors - no auth required)
create policy "enquiries_public_insert" on public.enquiries
  for insert with check (
    exists (
      select 1 from public.businesses
      where id = enquiries.business_id and is_published = true
    )
  );

-- Enquiry notes: all members read, any active member can add
create policy "enquiry_notes_member_read" on public.enquiry_notes
  for select using (business_id in (select public.get_my_business_ids()));

create policy "enquiry_notes_member_insert" on public.enquiry_notes
  for insert with check (
    business_id in (select public.get_my_business_ids()) and author_id = auth.uid()
  );

create policy "enquiry_notes_owner_delete" on public.enquiry_notes
  for delete using (
    public.my_role_in_business(business_id) in ('owner','admin')
  );

-- Orders: manager+ full, staff read
create policy "orders_member_read" on public.orders
  for select using (business_id in (select public.get_my_business_ids()));

create policy "orders_member_write" on public.orders
  for all using (
    public.my_role_in_business(business_id) in ('owner','admin','manager')
  ) with check (
    public.my_role_in_business(business_id) in ('owner','admin','manager')
  );

-- Order items: follow order access
create policy "order_items_member_read" on public.order_items
  for select using (
    exists (
      select 1 from public.orders where id = order_items.order_id
      and business_id in (select public.get_my_business_ids())
    )
  );

create policy "order_items_member_write" on public.order_items
  for all using (
    exists (
      select 1 from public.orders o where o.id = order_items.order_id
      and public.my_role_in_business(o.business_id) in ('owner','admin','manager')
    )
  ) with check (
    exists (
      select 1 from public.orders o where o.id = order_items.order_id
      and public.my_role_in_business(o.business_id) in ('owner','admin','manager')
    )
  );

-- Business settings: owner+admin
create policy "settings_member_read" on public.business_settings
  for select using (
    business_id in (select public.get_my_business_ids())
  );

create policy "settings_owner_write" on public.business_settings
  for all using (
    public.my_role_in_business(business_id) in ('owner','admin')
  ) with check (
    public.my_role_in_business(business_id) in ('owner','admin')
  );

-- ── 10. Backfill: assign owner memberships for existing businesses ──
insert into public.business_members (business_id, user_id, role, status)
select id, owner_id, 'owner', 'active'
from public.businesses
on conflict (business_id, user_id) do update set role = 'owner', status = 'active';

-- Backfill: assign free plan to existing businesses
insert into public.subscriptions (business_id, plan_id, status)
select b.id, p.id, 'active'
from public.businesses b
cross join public.plans p
where p.name = 'free'
on conflict (business_id) do nothing;
