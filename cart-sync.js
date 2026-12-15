/* GreenCart persistent cart — Phase 11.
 * Supabase is authoritative for authenticated customers; guests retain the local demo cart.
 * All database operations are scoped by the signed-in user and enforced again by RLS.
 */
(() => {
 const client=window.GreenCartAuth?.client||window.GreenCartCategories?.client;
 if(!client||!window.GreenCartSetCart||!window.GreenCartGetCart)return;
 let userId=null,hydrating=false,timer=null,chain=Promise.resolve(),generation=0;
 const say=(message)=>{const el=document.getElementById("toast");if(el&&message){el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}};
 const snapshot=()=>window.GreenCartGetCart().map(x=>({id:String(x.id),qty:Math.max(1,Math.min(99,Number(x.qty)||1))}));
 function queue(){
  if(!userId||hydrating)return;
  clearTimeout(timer);timer=setTimeout(()=>{chain=chain.then(flush).catch(error=>console.error("GreenCart cart sync:",error));},350);
 }
 async function flush(){
  const owner=userId;if(!owner)return;
  const cart=snapshot();
  if(!cart.length){
   const {error}=await client.from("cart_items").delete().eq("user_id",owner);
   if(error)throw error;return;
  }
  const ids=cart.map(x=>x.id);
  const {data:existing,error:readError}=await client.from("cart_items").select("product_id").eq("user_id",owner);
  if(readError)throw readError;
  const rows=cart.map(x=>({user_id:owner,product_id:x.id,quantity:x.qty}));
  const {error:upsertError}=await client.from("cart_items").upsert(rows,{onConflict:"user_id,product_id"});
  if(upsertError)throw upsertError;
  const stale=(existing||[]).map(x=>x.product_id).filter(id=>!ids.includes(id));
  if(stale.length){
   const {error}=await client.from("cart_items").delete().eq("user_id",owner).in("product_id",stale);
   if(error)throw error;
  }
 }
 async function hydrate(session){
  const nextId=session?.user?.id||null;
  if(!nextId){
   if(userId){userId=null;generation++;clearTimeout(timer);window.GreenCartSetCart([]);}
   return;
  }
  if(userId===nextId)return;
  const token=++generation;
  const guest=snapshot();
  userId=nextId;hydrating=true;
  try{
   const [{data:remote,error:cartError},{data:available,error:productError}]=await Promise.all([
    client.from("cart_items").select("product_id,quantity").eq("user_id",nextId),
    client.from("products").select("id,stock_quantity").eq("is_active",true)
   ]);
   if(token!==generation)return;
   if(cartError)throw cartError;if(productError)throw productError;
   const stock=new Map((available||[]).map(p=>[String(p.id),Math.max(0,Number(p.stock_quantity)||0)]));
   const merged=new Map();
   (remote||[]).forEach(x=>{const id=String(x.product_id),limit=stock.get(id)||0;if(limit)merged.set(id,Math.min(limit,99,Number(x.quantity)||1));});
   guest.forEach(x=>{const limit=stock.get(x.id)||0;if(limit)merged.set(x.id,Math.min(limit,99,(merged.get(x.id)||0)+x.qty));});
   window.GreenCartSetCart([...merged].map(([id,qty])=>({id,qty})));
   hydrating=false;
   await flush();
  }catch(error){
   hydrating=false;
   if(token===generation){console.error("GreenCart cart restore:",error);say("Your saved cart could not be synced. Please try again.");}
  }
 }
 async function start(){
  const {data:{session},error}=await client.auth.getSession();
  if(error){console.error("GreenCart session:",error);return;}
  await hydrate(session);
 }
 client.auth.onAuthStateChange((event,session)=>{
  if(event==="SIGNED_OUT"){generation++;userId=null;clearTimeout(timer);hydrating=false;window.GreenCartSetCart([]);return;}
  if(session)setTimeout(()=>hydrate(session),0);
 });
 window.GreenCartCartSync={queue,flush:()=>{chain=chain.then(flush);return chain;},refresh:start};
 start();
})();
