/* Database-backed product catalogue — Phase 06. */
(() => {
 const cfg=window.GREENCART_SUPABASE_CONFIG||{};
 if(!cfg.url||!cfg.publishableKey||!window.supabase?.createClient||!window.GreenCartSetProducts)return;
 const db=window.supabase.createClient(cfg.url,cfg.publishableKey);
 async function load(){
   const {data,error}=await db.from("products")
    .select("id,name,description,image_url,price_paise,unit,stock_quantity,category:categories(name)")
    .eq("is_active",true).order("name");
   if(error){console.error("GreenCart products:",error.message);return;}
   const mapped=(data||[]).map(p=>({
     id:p.id,name:p.name,category:p.category?.name||"Uncategorised",
     price:Number(p.price_paise)/100,unit:p.unit,stock:p.stock_quantity,
     description:p.description||"",image:p.image_url||""
   }));
   window.GreenCartSetProducts(mapped);
 }
 window.GreenCartProductCatalogue={reload:load};
 load();
})();
