-- GreenCart Phase 18: secure stock adjustments and inventory ledger.
create or replace function public.admin_adjust_stock(
  p_product_id uuid,
  p_quantity_delta integer,
  p_reason text,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product public.products%rowtype;
  v_new_stock integer;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_quantity_delta is null or p_quantity_delta=0 then
    raise exception 'Stock adjustment cannot be zero';
  end if;
  if p_reason not in ('opening_stock','restock','correction','damage','return','order') then
    raise exception 'Invalid stock adjustment reason';
  end if;

  select * into v_product from public.products where id=p_product_id for update;
  if not found then raise exception 'Product not found'; end if;
  v_new_stock := v_product.stock_quantity + p_quantity_delta;
  if v_new_stock < 0 then raise exception 'Stock cannot become negative'; end if;

  update public.products set stock_quantity=v_new_stock where id=p_product_id;
  insert into public.stock_movements(product_id,quantity_delta,reason,note,created_by)
  values(p_product_id,p_quantity_delta,p_reason,coalesce(nullif(trim(p_note),''),''),auth.uid());

  return jsonb_build_object(
    'product_id',p_product_id,
    'product_name',v_product.name,
    'previous_stock',v_product.stock_quantity,
    'new_stock',v_new_stock,
    'quantity_delta',p_quantity_delta
  );
end;
$$;

revoke all on function public.admin_adjust_stock(uuid,integer,text,text) from public;
revoke all on function public.admin_adjust_stock(uuid,integer,text,text) from anon;
grant execute on function public.admin_adjust_stock(uuid,integer,text,text) to authenticated;
