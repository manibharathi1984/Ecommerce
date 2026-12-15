/* GreenCart PIN delivery availability — Phase 14.
 * Reads merchant-managed delivery rules. No courier quote or booking is performed.
 */
(() => {
 const client=window.GreenCartCategories?.client;
 if(!client)return;
 const content=document.getElementById("modalContent");
 if(!content)return;
 content.addEventListener("change",event=>{
  if(event.target.name==="address"){
   const address=window.GreenCartGetAddresses?.()[Number(event.target.value)];
   const pin=document.getElementById("deliveryPin");
   if(address&&pin){pin.value=address.pin||"";window.GreenCartDeliveryQuote=null;const result=document.getElementById("deliveryResult");if(result)result.textContent="PIN updated. Check delivery availability.";}
  }
  if(event.target.id==="deliveryPin"){window.GreenCartDeliveryQuote=null;const result=document.getElementById("deliveryResult");if(result)result.textContent="PIN changed. Check delivery availability again.";}
 });
 content.addEventListener("click",async event=>{
  const button=event.target.closest("#checkDelivery");if(!button)return;
  const form=document.getElementById("checkoutForm"),pin=String(form?.elements.pin.value||"").trim(),result=document.getElementById("deliveryResult");
  if(!/^\d{6}$/.test(pin)){if(result)result.textContent="Enter a valid 6-digit Indian PIN code.";return;}
  button.disabled=true;button.textContent="Checking…";if(result)result.textContent="Checking configured delivery coverage…";
  try{
   const {data,error}=await client.from("delivery_zones").select("postal_code,is_serviceable,delivery_fee_paise,minimum_order_paise,estimated_min_days,estimated_max_days,notes").eq("postal_code",pin).eq("is_active",true).maybeSingle();
   if(error)throw error;
   if(!data||!data.is_serviceable){window.GreenCartDeliveryQuote=null;if(result)result.textContent="Delivery is not currently configured for this PIN code. Please contact support.";return;}
   const quote={postalCode:pin,serviceable:true,deliveryFeePaise:data.delivery_fee_paise,minimumOrderPaise:data.minimum_order_paise,minDays:data.estimated_min_days,maxDays:data.estimated_max_days,notes:data.notes||""};
   window.GreenCartDeliveryQuote=quote;
   const fee="₹"+(quote.deliveryFeePaise/100).toFixed(2),min="₹"+(quote.minimumOrderPaise/100).toFixed(2),days=quote.minDays===quote.maxDays?quote.minDays+" day(s)":quote.minDays+"–"+quote.maxDays+" days";
   if(result)result.textContent="Serviceable · Delivery fee "+fee+" · Minimum order "+min+" · Estimated "+days+". "+(quote.notes?quote.notes+" ":"")+"Merchant-configured estimate only; courier booking is not connected.";
  }catch(error){window.GreenCartDeliveryQuote=null;if(result)result.textContent="Could not check delivery: "+(error.message||"Please try again.");}
  finally{button.disabled=false;button.textContent="Check delivery availability";}
 });
})();
