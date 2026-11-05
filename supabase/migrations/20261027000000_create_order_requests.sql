create table if not exists public.order_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text not null check (char_length(customer_name) between 1 and 100),
  customer_email text not null check (char_length(customer_email) between 3 and 254),
  customer_phone text not null default '' check (char_length(customer_phone) <= 30),
  customer_message text not null default '' check (char_length(customer_message) <= 1000),
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  email_sent boolean not null default false
);

alter table public.order_requests enable row level security;

create table if not exists public.order_request_rate_limits (
  ip_hash text primary key check (char_length(ip_hash) = 64),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0)
);

alter table public.order_request_rate_limits enable row level security;

create or replace function public.consume_order_request_limit(
  p_ip_hash text,
  p_limit integer default 5,
  p_window_seconds integer default 900
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  current_window timestamptz;
  current_count integer;
begin
  if char_length(p_ip_hash) <> 64 or p_limit < 1 or p_window_seconds < 1 then
    return false;
  end if;

  insert into public.order_request_rate_limits (ip_hash, window_started_at, request_count)
  values (p_ip_hash, pg_catalog.now(), 1)
  on conflict (ip_hash) do update
  set
    window_started_at = case
      when public.order_request_rate_limits.window_started_at <= pg_catalog.now() - pg_catalog.make_interval(secs => p_window_seconds)
        then pg_catalog.now()
      else public.order_request_rate_limits.window_started_at
    end,
    request_count = case
      when public.order_request_rate_limits.window_started_at <= pg_catalog.now() - pg_catalog.make_interval(secs => p_window_seconds)
        then 1
      else public.order_request_rate_limits.request_count + 1
    end
  returning window_started_at, request_count into current_window, current_count;

  delete from public.order_request_rate_limits
  where window_started_at < pg_catalog.now() - interval '1 day';

  return current_count <= p_limit;
end;
$function$;

revoke all on function public.consume_order_request_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_order_request_limit(text, integer, integer) to service_role;