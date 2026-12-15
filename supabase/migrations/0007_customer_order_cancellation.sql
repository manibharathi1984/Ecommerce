-- GreenCart Phase 16: customer cancellation with transactional stock restoration.
create or replace function public.cancel_customer_order(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_order public.orders%rowtype;
  v_item record;
  v_rows integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id and user_id = v_user_id
  for update;
  if not found then
    raise exception 'Order not found';
  end if;
  if v_order.status <> 'placed' or v_order.payment_status <> 'pending' then
    raise exception 'This order can no longer be cancelled online';
  end if;

  for v_item in
    select product_id,product_name,quantity
    from public.order_items
    where order_id = v_order.id and product_id is not null
    for update
  loop
    update public.products
    set stock_quantity=stock_quantity+v_item.quantity
    where id=v_item.product_id;
    get diagnostics v_rows = row_count;
    if v_rows = 1 then
      insert into public.stock_movements(product_id,quantity_delta,reason,note,created_by)
      values (
        v_item.product_id,
        v_item.quantity,
        'return',
        'Restocked from cancelled order ' || v_order.order_number || ' (' || v_item.product_name || ')',
        v_user_id
      );
    end if;
  end loop;

  update public.orders set status='cancelled' where id=v_order.id;

  if v_order.coupon_code is not null then
    update public.coupons
    set usage_count=greatest(usage_count-1,0)
    where code=v_order.coupon_code;
  end if;

  return jsonb_build_object(
    'id',v_order.id,
    'order_number',v_order.order_number,
    'status','cancelled'
  );
end;
$$;

revoke all on function public.cancel_customer_order(uuid) from public;
revoke all on function public.cancel_customer_order(uuid) from anon;
grant execute on function public.cancel_customer_order(uuid) to authenticated;
