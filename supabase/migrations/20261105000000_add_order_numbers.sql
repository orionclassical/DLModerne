create sequence if not exists public.order_requests_order_number_seq;

alter table public.order_requests
  add column if not exists order_number bigint;

with numbered_orders as (
  select
    id,
    row_number() over (order by created_at, id) as order_number
  from public.order_requests
  where order_number is null
)
update public.order_requests as orders
set order_number = numbered_orders.order_number
from numbered_orders
where orders.id = numbered_orders.id;

select setval(
  'public.order_requests_order_number_seq',
  coalesce(max(order_number), 1),
  max(order_number) is not null
)
from public.order_requests;

alter table public.order_requests
  alter column order_number set default nextval('public.order_requests_order_number_seq'),
  alter column order_number set not null;

create unique index if not exists order_requests_order_number_key
  on public.order_requests (order_number);

grant usage, select on sequence public.order_requests_order_number_seq to service_role;
