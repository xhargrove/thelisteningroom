-- Merch store: products, variants (sizes + stock), orders, image bucket, RLS.

create table if not exists public.products (
  id uuid primary key default gen_random_uuid (),
  slug text not null unique,
  name text not null,
  description text,
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'usd',
  image_urls jsonb not null default '[]'::jsonb,
  active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now (),
  updated_at timestamptz not null default now ()
);

create index if not exists products_active_sort_idx on public.products (active, sort_order);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid (),
  product_id uuid not null references public.products (id) on delete cascade,
  label text not null,
  sku text,
  -- null = unlimited
  stock_quantity integer check (stock_quantity is null or stock_quantity >= 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now ()
);

create index if not exists product_variants_product_idx on public.product_variants (product_id, sort_order);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid (),
  stripe_session_id text not null unique,
  stripe_payment_intent_id text,
  customer_email text,
  customer_name text,
  fulfillment_method text not null default 'ship' check (fulfillment_method in ('ship', 'pickup')),
  shipping_address jsonb,
  items jsonb not null default '[]'::jsonb,
  amount_subtotal integer not null default 0,
  amount_shipping integer not null default 0,
  amount_total integer not null default 0,
  currency text not null default 'usd',
  status text not null default 'paid' check (status in ('paid', 'fulfilled', 'refunded')),
  oversold boolean not null default false,
  created_at timestamptz not null default now (),
  fulfilled_at timestamptz
);

create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_payment_intent_idx on public.orders (stripe_payment_intent_id);

alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;

-- Public storefront: read active products and their variants only.
create policy "Public read active products" on public.products for select to anon, authenticated
using (active = true);

create policy "Public read variants of active products" on public.product_variants for select to anon, authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_variants.product_id
      and p.active = true
  )
);

-- orders: no policies on purpose (service role only).

-- Atomic stock decrement. Returns true when fully satisfied, false when it had to clamp to 0 (oversold).
create or replace function public.merch_decrement_stock (p_variant_id uuid, p_qty integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_stock integer;
begin
  select stock_quantity into current_stock
  from public.product_variants
  where id = p_variant_id
  for update;

  if not found then
    return false;
  end if;

  if current_stock is null then
    return true;
  end if;

  if current_stock >= p_qty then
    update public.product_variants set stock_quantity = current_stock - p_qty where id = p_variant_id;
    return true;
  end if;

  update public.product_variants set stock_quantity = 0 where id = p_variant_id;
  return false;
end;
$$;

revoke all on function public.merch_decrement_stock (uuid, integer) from public, anon, authenticated;
grant execute on function public.merch_decrement_stock (uuid, integer) to service_role;

-- Public bucket for product images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'merch-images',
  'merch-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read merch images" on storage.objects;

create policy "Public read merch images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'merch-images');
