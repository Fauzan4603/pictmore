-- Create profiles table (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone_number text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

-- Profiles RLS policies
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Create photos table
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  google_drive_file_id text not null,
  thumbnail_url text not null,
  price decimal(10, 2) not null default 0,
  photographer_id uuid references auth.users(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.photos enable row level security;

-- Photos RLS policies - anyone can view photos
create policy "Anyone can view photos"
  on public.photos for select
  using (true);

-- Only photographers can insert their own photos
create policy "Photographers can insert their own photos"
  on public.photos for insert
  with check (auth.uid() = photographer_id);

create policy "Photographers can update their own photos"
  on public.photos for update
  using (auth.uid() = photographer_id);

create policy "Photographers can delete their own photos"
  on public.photos for delete
  using (auth.uid() = photographer_id);

-- Create orders table
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  guest_name text,
  guest_email text,
  guest_phone text not null,
  total_amount decimal(10, 2) not null,
  payment_status text not null default 'pending', -- pending, paid, failed
  midtrans_order_id text,
  midtrans_transaction_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.orders enable row level security;

-- Orders RLS policies
create policy "Users can view their own orders"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "Users can insert orders"
  on public.orders for insert
  with check (true); -- Allow guest checkout

-- Admins can view all orders (you can add admin check later)
create policy "Photographers can view all orders"
  on public.orders for select
  using (
    exists (
      select 1 from public.photos
      where photographer_id = auth.uid()
    )
  );

-- Create order_items table
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade not null,
  photo_id uuid references public.photos(id) on delete cascade not null,
  photo_title text not null,
  price decimal(10, 2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.order_items enable row level security;

-- Order items RLS policies
create policy "Users can view items from their orders"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
      and (orders.user_id = auth.uid() or exists (
        select 1 from public.photos
        where photographer_id = auth.uid()
      ))
    )
  );

create policy "Users can insert order items"
  on public.order_items for insert
  with check (true);

-- Create function to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone_number)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', null),
    coalesce(new.raw_user_meta_data ->> 'phone_number', null)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Create trigger for new user
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Create index for faster queries
create index if not exists photos_photographer_id_idx on public.photos(photographer_id);
create index if not exists orders_user_id_idx on public.orders(user_id);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
