/* GreenCart authenticated order history and details — Phase 16. */
(() => {
 const client=window.GreenCartAuth?.client;
 if(!client)return;
 const modal=document.getElementById("modalContent");
 const money=paise=>"₹"+(Number(paise||0)/100).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 let records=[];
 function show(content){modal.replaceChildren(content);document.getElementById("modalBackdrop").classList.add("show");}
 function frame(title){const root=el("section","gc-orders"),eyebrow=el("span","eyebrow","MY GREENCART"),heading=el("h2","",title);root.append(eyebrow,heading);return root;}
 async function load(){
  const root=frame("My Orders");root.append(el("p","muted","Loading your order history…"));show(root);
  const {data:{session},error:sessionError}=await client.auth.getSession();
  if(sessionError||!session){root.replaceChildren(el("h2","","Sign in to view your orders"));window.GreenCartAuth?.open();return;}
  const {data,error}=await client.from("orders").select("id,order_number,status,payment_status,subtotal_paise,discount_paise,delivery_fee_paise,total_paise,created_at,address_snapshot,customer_note,coupon_code,order_items(id,product_name,unit,unit_price_paise,quantity,line_total_paise)").order("created_at",{ascending:false});
  if(error){root.replaceChildren(el("h2","","Could not load orders"),el("p","error-text",error.message));return;}
  records=data||[];root.replaceChildren(el("span","eyebrow","MY GREENCART"),el("h2","","My Orders"));
  if(!records.length){root.append(el("div","empty-state","No orders yet. Your confirmed orders will appear here."));show(root);return;}
  records.forEach(order=>{
   const card=el("article","order-card"),top=el("div",""),name=el("b","",order.order_number),date=el("small","",new Date(order.created_at).toLocaleString("en-IN")),total=el("strong","",money(order.total_paise)),status=el("span","status",order.status.replaceAll("_"," ")+" · payment "+order.payment_status);
   top.append(name,date);card.append(top,total,status);
   const actions=el("div","account-actions"),details=el("button","secondary","View details");details.type="button";details.dataset.orderDetails=order.id;actions.append(details);
   if(order.status==="placed"&&order.payment_status==="pending"){const cancel=el("button","text-button","Cancel order");cancel.type="button";cancel.dataset.orderCancel=order.id;actions.append(cancel);}
   card.append(actions);root.append(card);
  });
  show(root);
 }
 function detail(order){
  const root=frame("Order "+order.order_number),date=el("p","muted",new Date(order.created_at).toLocaleString("en-IN"));
  root.append(date,el("p","status",order.status.replaceAll("_"," ")+" · payment "+order.payment_status));
  const address=order.address_snapshot||{},addressBox=el("div","address-card");
  addressBox.append(el("b","",address.recipient_name||"Delivery address"),el("p","",[(address.address_line||""),address.landmark,address.city,address.state,address.postal_code].filter(Boolean).join(", ")),el("small","",address.phone||""));
  root.append(addressBox);
  const items=el("div","");(order.order_items||[]).forEach(item=>{const row=el("div","drawer-row");row.append(el("div","",item.product_name+" · "+item.quantity+" × "+money(item.unit_price_paise)),el("strong","",money(item.line_total_paise)));items.append(row);});root.append(items);
  const totals=el("div","checkout-total");totals.append(el("span","","Subtotal"),el("b","",money(order.subtotal_paise)));root.append(totals);
  const discount=el("div","checkout-total");discount.append(el("span","","Discount"),el("b","","−"+money(order.discount_paise)));root.append(discount);
  const delivery=el("div","checkout-total");delivery.append(el("span","","Delivery fee"),el("b","",money(order.delivery_fee_paise)));root.append(delivery);
  const total=el("div","checkout-total");total.append(el("span","","Total"),el("b","",money(order.total_paise)));root.append(total);
  if(order.customer_note)root.append(el("p","muted","Note: "+order.customer_note));
  const back=el("button","secondary","Back to orders");back.type="button";back.dataset.ordersBack="true";root.append(back);show(root);
 }
 modal.addEventListener("click",async event=>{
  const detailButton=event.target.closest("[data-order-details]");
  if(detailButton){const order=records.find(x=>x.id===detailButton.dataset.orderDetails);if(order)detail(order);return;}
  if(event.target.closest("[data-orders-back]")){load();return;}
  const cancel=event.target.closest("[data-order-cancel]");if(cancel){
   if(cancel.dataset.confirmCancel!=="yes"){cancel.dataset.confirmCancel="yes";cancel.textContent="Confirm cancellation";window.GreenCartToast?.("Select Confirm cancellation to continue.");return;}
   cancel.disabled=true;cancel.textContent="Cancelling…";
   const {data,error}=await client.rpc("cancel_customer_order",{p_order_id:cancel.dataset.orderCancel});
   if(error){cancel.disabled=false;cancel.textContent="Cancel order";cancel.dataset.confirmCancel="";window.GreenCartToast?.(error.message);return;}
   await load();
  }
 });
 const ordersButton=document.getElementById("ordersBtn");if(ordersButton)ordersButton.onclick=load;
 window.GreenCartOrders={open:load,refresh:load};
})();
