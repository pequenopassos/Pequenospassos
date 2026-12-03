-- Pequenas Partes: pedidos manuais via WhatsApp e acesso administrativo
-- Execute este arquivo no SQL Editor do Supabase depois do seed_catalog.sql.

create or replace function public.create_manual_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_delivery_address text,
  p_notes text,
  p_items jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_total numeric(10,2) := 0;
  v_item record;
  v_product public.products%rowtype;
begin
  if coalesce(trim(p_customer_name),'') = '' then raise exception 'Informe seu nome.'; end if;
  if coalesce(trim(p_customer_phone),'') = '' then raise exception 'Informe seu WhatsApp.'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'O pedido está vazio.'; end if;

  for v_item in
    select (item->>'id')::integer as product_number, (item->>'quantity')::integer as quantity
    from jsonb_array_elements(p_items) as x(item)
  loop
    if v_item.product_number < 1 or v_item.product_number > 28 or v_item.quantity < 1 or v_item.quantity > 99 then
      raise exception 'Produto ou quantidade inválida.';
    end if;
    select * into v_product from public.products
    where id = ('20000000-0000-4000-8000-' || lpad(v_item.product_number::text,12,'0'))::uuid
      and active = true;
    if not found then raise exception 'Um dos produtos não está disponível.'; end if;
    v_total := v_total + (v_product.price * v_item.quantity);
  end loop;

  insert into public.orders (customer_name,customer_phone,customer_email,delivery_address,notes,total,status)
  values (trim(p_customer_name),trim(p_customer_phone),nullif(trim(coalesce(p_customer_email,'')),''),nullif(trim(coalesce(p_delivery_address,'')),''),nullif(trim(coalesce(p_notes,'')),''),v_total,'awaiting_payment')
  returning id into v_order_id;

  for v_item in
    select (item->>'id')::integer as product_number, (item->>'quantity')::integer as quantity
    from jsonb_array_elements(p_items) as x(item)
  loop
    select * into v_product from public.products
    where id = ('20000000-0000-4000-8000-' || lpad(v_item.product_number::text,12,'0'))::uuid
      and active = true;
    insert into public.order_items (order_id,product_id,product_name,quantity,unit_price,subtotal)
    values (v_order_id,v_product.id,v_product.name,v_item.quantity,v_product.price,v_product.price*v_item.quantity);
  end loop;

  return jsonb_build_object('order_id',v_order_id,'total',v_total,'status','awaiting_payment');
end;
$$;

revoke all on function public.create_manual_order(text,text,text,text,text,jsonb) from public;
grant execute on function public.create_manual_order(text,text,text,text,text,jsonb) to anon, authenticated;

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and lower(role) = 'admin'
  );
$$;
revoke all on function public.is_store_admin() from public;
grant execute on function public.is_store_admin() to authenticated;

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "Store admins can read orders" on public.orders;
create policy "Store admins can read orders" on public.orders
for select to authenticated using (public.is_store_admin());

drop policy if exists "Store admins can update orders" on public.orders;
create policy "Store admins can update orders" on public.orders
for update to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "Store admins can read order items" on public.order_items;
create policy "Store admins can read order items" on public.order_items
for select to authenticated using (public.is_store_admin());

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
for select to authenticated using (id = auth.uid());
