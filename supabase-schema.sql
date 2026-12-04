-- ============================================================
-- BizCaptain Database Schema
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── Profiles ────────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  email       text,
  avatar_url  text,
  phone       text,
  created_at  timestamptz default now() not null,
  updated_at  timestamptz default now() not null
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── Businesses ───────────────────────────────────────────────
create table if not exists public.businesses (
  id                     uuid primary key default uuid_generate_v4(),
  owner_id               uuid not null references auth.users(id) on delete cascade,
  name                   text not null,
  slug                   text unique not null,
  description            text,
  category               text,
  email                  text,
  phone                  text,
  address                text,
  city                   text,
  state                  text,
  country                text default 'India',
  logo_url               text,
  cover_url              text,
  profile_image_url      text,
  brand_color            text default '#1264D8',
  website                text,
  whatsapp_number        text,
  social_links           jsonb default '{}',
  working_hours          jsonb default '{}',
  is_published           boolean default false,
  show_prices_publicly   boolean default true,
  status                 text default 'onboarding' check (status in ('onboarding','active','suspended')),
  onboarding_completed   boolean default false,
  created_at             timestamptz default now() not null,
  updated_at             timestamptz default now() not null
);

-- ── Business Members ─────────────────────────────────────────
create table if not exists public.business_members (
  id           uuid primary key default uuid_generate_v4(),
  business_id  uuid not null references public.businesses(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  role         text default 'staff' check (role in ('owner','admin','manager','staff')),
  invited_by   uuid references auth.users(id),
  created_at   timestamptz default now() not null,
  updated_at   timestamptz default now() not null,
  unique(business_id, user_id)
);

-- ── Products ─────────────────────────────────────────────────
create table if not exists public.products (
  id           uuid primary key default uuid_generate_v4(),
  business_id  uuid not null references public.businesses(id) on delete cascade,
  name         text not null,
  description  text,
  category     text,
  sku          text,
  type         text default 'product' check (type in ('product','service')),
  price        numeric(12,2),
  images       text[] default '{}',
  status       text default 'draft' check (status in ('draft','published','archived')),
  is_featured  boolean default false,
  is_available boolean default true,
  created_at   timestamptz default now() not null,
  updated_at   timestamptz default now() not null
);

-- ── Customers ────────────────────────────────────────────────
create table if not exists public.customers (
  id           uuid primary key default uuid_generate_v4(),
  business_id  uuid not null references public.businesses(id) on delete cascade,
  name         text not null,
  phone        text,
  email        text,
  address      text,
  notes        text,
  created_at   timestamptz default now() not null,
  updated_at   timestamptz default now() not null
);

-- ── Enquiries ────────────────────────────────────────────────
create table if not exists public.enquiries (
  id               uuid primary key default uuid_generate_v4(),
  business_id      uuid not null references public.businesses(id) on delete cascade,
  customer_name    text not null,
  customer_email   text,
  customer_phone   text,
  product_id       uuid references public.products(id) on delete set null,
  product_name     text,
  message          text,
  status           text default 'new' check (status in ('new','contacted','follow_up','converted','closed')),
  source           text,
  created_at       timestamptz default now() not null,
  updated_at       timestamptz default now() not null
);

-- ── Enquiry Notes ────────────────────────────────────────────
create table if not exists public.enquiry_notes (
  id           uuid primary key default uuid_generate_v4(),
  enquiry_id   uuid not null references public.enquiries(id) on delete cascade,
  business_id  uuid not null references public.businesses(id) on delete cascade,
  author_id    uuid not null references auth.users(id) on delete cascade,
  content      text not null,
  created_at   timestamptz default now() not null
);

-- ── Orders ───────────────────────────────────────────────────
create table if not exists public.orders (
  id                      uuid primary key default uuid_generate_v4(),
  business_id             uuid not null references public.businesses(id) on delete cascade,
  order_number            text not null,
  customer_id             uuid references public.customers(id) on delete set null,
  customer_name           text not null,
  customer_phone          text,
  status                  text default 'pending' check (status in ('pending','confirmed','processing','ready','dispatched','delivered','cancelled')),
  total_amount            numeric(12,2) default 0,
  notes                   text,
  order_date              timestamptz default now() not null,
  expected_delivery_date  timestamptz,
  created_at              timestamptz default now() not null,
  updated_at              timestamptz default now() not null
);

-- ── Order Items ──────────────────────────────────────────────
create table if not exists public.order_items (
  id           uuid primary key default uuid_generate_v4(),
  order_id     uuid not null references public.orders(id) on delete cascade,
  product_id   uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity     integer not null default 1,
  unit_price   numeric(12,2) not null default 0,
  total        numeric(12,2) not null default 0,
  created_at   timestamptz default now() not null
);

-- ── Business Settings ────────────────────────────────────────
create table if not exists public.business_settings (
  id                       uuid primary key default uuid_generate_v4(),
  business_id              uuid unique not null references public.businesses(id) on delete cascade,
  notifications            jsonb default '{}',
  public_profile_settings  jsonb default '{}',
  created_at               timestamptz default now() not null,
  updated_at               timestamptz default now() not null
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.profiles          enable row level security;
alter table public.businesses        enable row level security;
alter table public.business_members  enable row level security;
alter table public.products          enable row level security;
alter table public.customers         enable row level security;
alter table public.enquiries         enable row level security;
alter table public.enquiry_notes     enable row level security;
alter table public.orders            enable row level security;
alter table public.order_items       enable row level security;
alter table public.business_settings enable row level security;

-- Profiles: users can read/update their own
create policy "profiles_own" on public.profiles
  for all using (auth.uid() = id);

-- Businesses: owner has full access
create policy "businesses_owner" on public.businesses
  for all using (auth.uid() = owner_id);

-- Business members can read their business
create policy "businesses_member_read" on public.businesses
  for select using (
    exists (
      select 1 from public.business_members
      where business_id = businesses.id and user_id = auth.uid()
    )
  );

-- Business members table: owner + member access
create policy "members_access" on public.business_members
  for all using (
    user_id = auth.uid() or
    exists (
      select 1 from public.businesses
      where id = business_members.business_id and owner_id = auth.uid()
    )
  );

-- Products, customers, enquiries, orders: business owner access
create policy "products_owner" on public.products
  for all using (
    exists (select 1 from public.businesses where id = products.business_id and owner_id = auth.uid())
  );

create policy "customers_owner" on public.customers
  for all using (
    exists (select 1 from public.businesses where id = customers.business_id and owner_id = auth.uid())
  );

create policy "enquiries_owner" on public.enquiries
  for all using (
    exists (select 1 from public.businesses where id = enquiries.business_id and owner_id = auth.uid())
  );

create policy "enquiry_notes_owner" on public.enquiry_notes
  for all using (
    exists (select 1 from public.businesses where id = enquiry_notes.business_id and owner_id = auth.uid())
  );

create policy "orders_owner" on public.orders
  for all using (
    exists (select 1 from public.businesses where id = orders.business_id and owner_id = auth.uid())
  );

create policy "order_items_owner" on public.order_items
  for all using (
    exists (
      select 1 from public.orders o
      join public.businesses b on b.id = o.business_id
      where o.id = order_items.order_id and b.owner_id = auth.uid()
    )
  );

create policy "settings_owner" on public.business_settings
  for all using (
    exists (select 1 from public.businesses where id = business_settings.business_id and owner_id = auth.uid())
  );
