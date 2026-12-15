-- GreenCart Phase 17: controlled admin order status workflow.
create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_rows integer;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_new_status not in ('confirmed','packed','shipped','out_for_delivery','delivered','cancelled','return_requested','returned') then
    raise exception 'Unsupported order status';
  end if;

  select * into v_order from public.orders where id=p_order_id for update;
  if not found then raise exception 'Order not found'; end if;

  if not (
    (v_order.status='placed' and p_new_status in ('confirmed','cancelled')) or
    (v_order.status='confirmed' and p_new_status in ('packed','cancelled')) or
    (v_order.status='packed' and p_new_status in ('shipped','cancelled')) or
    (v_order.status='shipped' and p_new_status='out_for_delivery') or
    (v_order.status='out_for_delivery' and p_new_status='delivered') or
    (v_order.status='delivered' and p_new_status='return_requested') or
    (v_order.status='return_requested' and p_new_status='returned')
  ) then
    raise exception 'Invalid order status transition: % to %',v_order.status,p_new_status;
  end if;

  if p_new_status='cancelled' then
    if v_order.payment_status <> 'pending' then
      raise exception 'Paid orders require the refund workflow before cancellation';
    end if;
    for v_item in
      select product_id,product_name,quantity
      from public.order_items
      where order_id=v_order.id and product_id is not null
      for update
    loop
      update public.products set stock_quantity=stock_quantity+v_item.quantity where id=v_item.product_id;
      get diagnostics v_rows = row_count;
      if v_rows=1 then
        insert into public.stock_movements(product_id,quantity_delta,reason,note,created_by)
        values(v_item.product_id,v_item.quantity,'return',
          'Restocked from admin-cancelled order '||v_order.order_number||' ('||v_item.product_name||')',
          auth.uid());
      end if;
    end loop;
    if v_order.coupon_code is not null then
      update public.coupons set usage_count=greatest(usage_count-1,0) where code=v_order.coupon_code;
    end if;
  end if;

  update public.orders set status=p_new_status where id=v_order.id;
  return jsonb_build_object('id',v_order.id,'order_number',v_order.order_number,'status',p_new_status);
end;
$$;

revoke all on function public.admin_update_order_status(uuid,text) from public;
revoke all on function public.admin_update_order_status(uuid,text) from anon;
grant execute on function public.admin_update_order_status(uuid,text) to authenticated;
