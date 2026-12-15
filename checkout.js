/* GreenCart secure checkout client.
 * Final prices, stock, coupon rules and delivery fee are recalculated by the database RPC.
 */
(() => {
 const client=window.GreenCartAuth?.client;
 if(!client)return;
 const say=(text,error=false)=>{
  const el=document.getElementById("deliveryResult")||document.getElementById("modalContent");
  if(el){el.textContent=text;el.className=error?"error-text":"success-text";}
 };
 async function submit(form){
  const button=form.querySelector('button[type="submit"]');
  const fd=new FormData(form),addresses=window.GreenCartGetAddresses?.()||[];
  const address=addresses[Number(fd.get("address"))];
  if(!address?.id){say("Please sign in and select a saved delivery address before placing an order.",true);return;}
  if(String(fd.get("pin")||"")!==String(address.pin||"")){say("The PIN code must match the selected saved address.",true);return;}
  const {data:{session},error:sessionError}=await client.auth.getSession();
  if(sessionError||!session){say("Your session has expired. Please sign in again.",true);window.GreenCartAuth?.open();return;}
  button.disabled=true;button.textContent="Placing order…";
  try{
   const {data,error}=await client.functions.invoke("create-order",{body:{
    address_id:address.id,
    coupon_code:String(fd.get("coupon")||"").trim().toUpperCase()||null,
    customer_note:""
   }});
   if(error)throw error;
   const order=data?.order;
   if(!order?.order_number)throw new Error("The order service returned an incomplete response.");
   window.GreenCartSetCart?.([]);
   const content=document.getElementById("modalContent");content.replaceChildren();
   const eyebrow=document.createElement("span");eyebrow.className="eyebrow";eyebrow.textContent="ORDER CONFIRMED";
   const heading=document.createElement("h2");heading.textContent="Thank you for your order";
   const number=document.createElement("p");number.textContent="Order number: "+order.order_number;
   const total=document.createElement("h3");total.textContent="Total: ₹"+(Number(order.total_paise)/100).toFixed(2);
   const status=document.createElement("p");status.textContent="Order placed · Payment pending. No payment has been collected.";
   const note=document.createElement("p");note.className="muted";note.textContent="Your order is saved. Payment gateway integration will be added in the final phase.";
   content.append(eyebrow,heading,number,total,status,note);
  }catch(error){
   const message=error?.context?.json?.error||error.message||"Could not place your order. Please try again.";
   say(message,true);
  }finally{if(button.isConnected){button.disabled=false;button.textContent="Place order (payment pending) →";}}
 }
 window.GreenCartCheckout={submit};
})();
