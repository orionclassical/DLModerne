alter table public.order_requests
  add column if not exists delivery_country text not null default '',
  add column if not exists delivery_street_address text not null default '',
  add column if not exists delivery_address_details text not null default '',
  add column if not exists delivery_postal_code text not null default '',
  add column if not exists delivery_city text not null default '',
  add column if not exists receive_offers boolean not null default false;