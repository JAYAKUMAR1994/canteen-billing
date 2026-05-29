-- Canteen Billing SQL schema for Supabase PostgreSQL

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique not null,
  email text unique not null,
  role text not null default 'Staff',
  name text,
  created_at timestamptz default now()
);

create table if not exists menu_items (
  id serial primary key,
  item_name text not null,
  category text not null,
  price numeric(10,2) not null default 0,
  available boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists customers (
  id serial primary key,
  name text,
  phone text,
  email text,
  created_at timestamptz default now()
);

create table if not exists orders (
  id serial primary key,
  token_no text unique not null,
  customer_id int references customers(id),
  subtotal numeric(10,2) not null,
  gst numeric(10,2) not null,
  total numeric(10,2) not null,
  payment_mode text not null,
  status text not null default 'Pending',
  note text,
  created_at timestamptz default now()
);

create table if not exists order_items (
  id serial primary key,
  order_id int references orders(id) on delete cascade,
  menu_item_id int references menu_items(id),
  quantity int not null,
  price numeric(10,2) not null,
  total numeric(10,2) not null
);

create table if not exists payments (
  id serial primary key,
  order_id int references orders(id) on delete cascade,
  payment_mode text not null,
  amount numeric(10,2) not null,
  paid_at timestamptz default now()
);

create table if not exists stocks (
  id serial primary key,
  menu_item_id int references menu_items(id),
  available_qty int not null default 0,
  updated_at timestamptz default now()
);

create table if not exists settings (
  id serial primary key,
  gst_percentage numeric(5,2) not null default 5,
  canteen_name text,
  address text,
  phone text,
  upi_id text,
  updated_at timestamptz default now()
);
