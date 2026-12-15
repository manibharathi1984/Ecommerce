-- GreenCart Phase 15: trusted, transactional order creation.
-- Called only through the authenticated create-order Edge Function.
alter table public.orders add column if not exists coupon_code text;

create or replace function public.place_order(
  p_address_id uuid,
  p_coupon_code text default null,
  p_customer_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_address public.addresses%rowtype;
  v_zone public.delivery_zones%rowtype;
  v_coupon public.coupons%rowtype;
  v_order_id uuid;
  v_order_number text;
  v_subtotal bigint := 0;
  v_discount bigint := 0;
  v_promo_discount bigint := 0;
  v_coupon_discount bigint := 0;
  v_item_discount bigint := 0;
  v_post_promo_subtotal bigint := 0;
  v_delivery_fee bigint := 0;
  v_total bigint := 0;
  v_cart_count integer := 0;
  v_valid_count integer := 0;
  v_locked_count integer := 0;
  v_coupon_code text := nullif(upper(trim(coalesce(p_coupon_code,''))), '');
  v_item record;
  v_rows integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select * into v_address
  from public.addresses
  where id = p_address_id and user_id = v_user_id;
  if not found then
    raise exception 'Select a valid saved delivery address';
  end if;

  select * into v_zone
  from public.delivery_zones
  where postal_code = v_address.postal_code and is_active = true and is_serviceable = true;
  if not found then
    raise exception 'Delivery is not available for this PIN code';
  end if;
  v_delivery_fee := v_zone.delivery_fee_paise;

  select count(*) into v_cart_count
  from public.cart_items where user_id = v_user_id;
  if v_cart_count = 0 then
    raise exception 'Your cart is empty';
  end if;

  select count(*) into v_valid_count
  from public.cart_items ci
  join public.products p on p.id = ci.product_id
  where ci.user_id = v_user_id and p.is_active = true;
  if v_valid_count <> v_cart_count then
    raise exception 'One or more cart products are no longer available. Refresh your cart';
  end if;

  -- Lock cart and product rows, then calculate using database prices and stock.
  for v_item in
    select ci.product_id, ci.quantity, p.name, p.unit, p.price_paise, p.stock_quantity
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    where ci.user_id = v_user_id and p.is_active = true
    order by p.id
    for update of ci, p
  loop
    v_locked_count := v_locked_count + 1;
    if v_item.quantity < 1 or v_item.quantity > 99 then
      raise exception 'Invalid cart quantity';
    end if;
    if v_item.stock_quantity < v_item.quantity then
      raise exception 'Insufficient stock for %', v_item.name;
    end if;
    v_subtotal := v_subtotal + (v_item.price_paise::bigint * v_item.quantity);
  end loop;
  if v_locked_count = 0 or v_locked_count <> v_cart_count then
    raise exception 'Your cart changed while checkout was starting. Please retry';
  end if;

  if v_subtotal < v_zone.minimum_order_paise then
    raise exception 'Minimum order value for this PIN code is ₹%', (v_zone.minimum_order_paise::numeric / 100)::text;
  end if;

  -- Apply the best active product/category/global promotion to each cart line.
  -- Fixed promotion values are interpreted as a per-unit INR amount stored in paise.
  for v_item in
    select ci.product_id,ci.quantity,p.price_paise,p.category_id
    from public.cart_items ci
    join public.products p on p.id=ci.product_id
    where ci.user_id=v_user_id and p.is_active=true
    order by p.id
  loop
    v_item_discount := 0;
    select least(
      v_item.price_paise::bigint * v_item.quantity,
      case when pr.discount_type='percentage'
        then floor((v_item.price_paise::bigint * v_item.quantity) * pr.discount_value / 100.0)
        else pr.discount_value::bigint * v_item.quantity
      end,
      coalesce(pr.maximum_discount_paise,2147483647)
    )
    into v_item_discount
    from public.promotions pr
    where pr.is_active=true
      and (pr.starts_at is null or pr.starts_at<=now())
      and (pr.ends_at is null or pr.ends_at>now())
      and v_subtotal>=pr.minimum_order_paise
      and (pr.product_id is null or pr.product_id=v_item.product_id)
      and (pr.category_id is null or pr.category_id=v_item.category_id)
    order by least(
      v_item.price_paise::bigint * v_item.quantity,
      case when pr.discount_type='percentage'
        then floor((v_item.price_paise::bigint * v_item.quantity) * pr.discount_value / 100.0)
        else pr.discount_value::bigint * v_item.quantity
      end,
      coalesce(pr.maximum_discount_paise,2147483647)
    ) desc
    limit 1;
    v_promo_discount := v_promo_discount + coalesce(v_item_discount,0);
  end loop;
  v_post_promo_subtotal := v_subtotal - v_promo_discount;

  if v_coupon_code is not null then
    select * into v_coupon
    from public.coupons
    where code = v_coupon_code
      and is_active = true
      and (starts_at is null or starts_at <= now())
      and (ends_at is null or ends_at > now())
    for update;
    if not found then
      raise exception 'Coupon code is invalid or expired';
    end if;
    if v_post_promo_subtotal < v_coupon.minimum_order_paise then
      raise exception 'Minimum order value for this coupon has not been reached after promotions';
    end if;
    if v_coupon.usage_limit is not null and v_coupon.usage_count >= v_coupon.usage_limit then
      raise exception 'Coupon usage limit has been reached';
    end if;
    if v_coupon.discount_type = 'percentage' then
      v_coupon_discount := floor(v_post_promo_subtotal * v_coupon.discount_value / 100.0);
    else
      v_coupon_discount := v_coupon.discount_value;
    end if;
    if v_coupon.maximum_discount_paise is not null then
      v_coupon_discount := least(v_coupon_discount, v_coupon.maximum_discount_paise);
    end if;
    v_coupon_discount := least(v_coupon_discount, v_post_promo_subtotal);
  end if;

  v_discount := v_promo_discount + v_coupon_discount;
  v_total := v_subtotal - v_discount + v_delivery_fee;
  if v_subtotal > 2147483647 or v_discount > 2147483647 or v_delivery_fee > 2147483647 or v_total > 2147483647 then
    raise exception 'Order total exceeds the supported limit';
  end if;

  insert into public.orders(
    user_id,address_snapshot,status,subtotal_paise,discount_paise,
    delivery_fee_paise,total_paise,payment_status,coupon_code,customer_note
  ) values (
    v_user_id,
    jsonb_build_object(
      'recipient_name',v_address.recipient_name,
      'phone',v_address.phone,
      'address_line',v_address.address_line,
      'landmark',v_address.landmark,
      'city',v_address.city,
      'state',v_address.state,
      'postal_code',v_address.postal_code
    ),
    'placed',v_subtotal::integer,v_discount::integer,
    v_delivery_fee::integer,v_total::integer,'pending',v_coupon_code,
    nullif(trim(coalesce(p_customer_note,'')),'')
  ) returning id,order_number into v_order_id,v_order_number;

  for v_item in
    select ci.product_id,ci.quantity,p.name,p.unit,p.price_paise
    from public.cart_items ci
    join public.products p on p.id=ci.product_id
    where ci.user_id=v_user_id and p.is_active=true
    order by p.id
  loop
    update public.products
    set stock_quantity=stock_quantity-v_item.quantity
    where id=v_item.product_id and is_active=true and stock_quantity>=v_item.quantity;
    get diagnostics v_rows = row_count;
    if v_rows <> 1 then
      raise exception 'Stock changed while placing your order. Please retry';
    end if;

    insert into public.order_items(
      order_id,product_id,product_name,unit,unit_price_paise,quantity,line_total_paise
    ) values (
      v_order_id,v_item.product_id,v_item.name,v_item.unit,v_item.price_paise,
      v_item.quantity,(v_item.price_paise::bigint*v_item.quantity)::integer
    );
  end loop;

  delete from public.cart_items where user_id=v_user_id;

  if v_coupon_code is not null then
    update public.coupons set usage_count=usage_count+1 where id=v_coupon.id;
  end if;

  return jsonb_build_object(
    'id',v_order_id,
    'order_number',v_order_number,
    'status','placed',
    'payment_status','pending',
    'subtotal_paise',v_subtotal,
    'discount_paise',v_discount,
    'delivery_fee_paise',v_delivery_fee,
    'total_paise',v_total
  );
end;
$$;

revoke all on function public.place_order(uuid,text,text) from public;
revoke all on function public.place_order(uuid,text,text) from anon;
grant execute on function public.place_order(uuid,text,text) to authenticated;
