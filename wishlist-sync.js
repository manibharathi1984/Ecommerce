/* GreenCart persistent wishlist — Phase 12.
 * Authenticated wishlist rows are stored per customer; guest wishlist remains local.
 */
(() => {
 const client=window.GreenCartAuth?.client||window.GreenCartCategories?.client;
 if(!client||!window.GreenCartSetWishlist||!window.GreenCartGetWishlist)return;
 let userId=null,hydrating=false,timer=null,chain=Promise.resolve(),generation=0;
 const snapshot=()=>window.GreenCartGetWishlist().map(String);
 function queue(){
  if(!userId||hydrating)return;
  clearTimeout(timer);timer=setTimeout(()=>{chain=chain.then(flush).catch(e=>console.error("GreenCart wishlist sync:",e));},350);
 }
 async function flush(){
  const owner=userId;if(!owner)return;
  const ids=snapshot();
  const {data:existing,error:readError}=await client.from("wishlist_items").select("product_id").eq("user_id",owner);
  if(readError)throw readError;
  if(ids.length){
   const {error}=await client.from("wishlist_items").upsert(ids.map(product_id=>({user_id:owner,product_id})),{onConflict:"user_id,product_id"});
   if(error)throw error;
  }
  const stale=(existing||[]).map(x=>String(x.product_id)).filter(id=>!ids.includes(id));
  if(stale.length){const {error}=await client.from("wishlist_items").delete().eq("user_id",owner).in("product_id",stale);if(error)throw error;}
 }
 async function hydrate(session){
  const next=session?.user?.id||null;
  if(!next){if(userId){userId=null;generation++;clearTimeout(timer);window.GreenCartSetWishlist([]);}return;}
  if(userId===next)return;
  const token=++generation,guest=snapshot();userId=next;hydrating=true;
  try{
   const [{data:remote,error:readError},{data:available,error:productError}]=await Promise.all([
    client.from("wishlist_items").select("product_id").eq("user_id",next),
    client.from("products").select("id").eq("is_active",true)
   ]);
   if(token!==generation)return;
   if(readError)throw readError;if(productError)throw productError;
   const valid=new Set((available||[]).map(p=>String(p.id)));
   const merged=[...new Set([...(remote||[]).map(x=>String(x.product_id)),...guest])].filter(id=>valid.has(id));
   window.GreenCartSetWishlist(merged);hydrating=false;await flush();
  }catch(error){hydrating=false;if(token===generation)console.error("GreenCart wishlist restore:",error);}
 }
 async function start(){const {data:{session},error}=await client.auth.getSession();if(error){console.error("GreenCart session:",error);return;}await hydrate(session);}
 client.auth.onAuthStateChange((event,session)=>{
  if(event==="SIGNED_OUT"){generation++;userId=null;clearTimeout(timer);hydrating=false;window.GreenCartSetWishlist([]);return;}
  if(session)setTimeout(()=>hydrate(session),0);
 });
 window.GreenCartWishlistSync={queue,flush:()=>{chain=chain.then(flush);return chain;},refresh:start};
 start();
})();
