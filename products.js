/* Database-backed product catalogue — Phases 06 and 08. */
(() => {
 const cfg=window.GREENCART_SUPABASE_CONFIG||{};
 if(!cfg.url||!cfg.publishableKey||!window.supabase?.createClient||!window.GreenCartSetProducts)return;
 const db=window.GreenCartCategories?.client||window.supabase.createClient(cfg.url,cfg.publishableKey);
 const pageSize=12;let page=0,total=0,busy=false,debounce;
 const pager=document.getElementById("productPagination");
 const searchInput=document.getElementById("productSearch");
 const categorySelect=document.getElementById("categorySelect");
 const priceSelect=document.getElementById("priceFilter");
 const sortSelect=document.getElementById("sort");
 const countLabel=document.getElementById("resultCount");
 if(pager){
  pager.style.display="flex";pager.style.justifyContent="center";pager.style.alignItems="center";pager.style.gap="12px";pager.style.marginTop="22px";
  pager.innerHTML='<button type="button" class="secondary" id="productPrev">Previous</button><span id="productPageLabel" class="muted"></span><button type="button" class="secondary" id="productNext">Next</button>';
 }
 async function search(reset=true){
  if(busy)return;if(reset)page=0;busy=true;
  const q=searchInput?.value.trim()||"",categoryName=categorySelect?.value||"All",price=priceSelect?.value||"all",sort=sortSelect?.value||"featured";
  if(countLabel)countLabel.textContent="Loading products…";
  try{
   let query=db.from("products").select("id,name,description,image_url,price_paise,unit,stock_quantity,category_id,category:categories(name)",{count:"exact"}).eq("is_active",true);
   if(q)query=query.ilike("name","%"+q.replace(/[%_]/g,"")+"%");
   if(categoryName!=="All"){
    const {data:cats,error:catError}=await db.from("categories").select("id").eq("name",categoryName).eq("is_active",true).limit(1);
    if(catError)throw catError;
    if(!cats?.length){total=0;window.GreenCartSetProducts([]);updatePager();return;}
    query=query.eq("category_id",cats[0].id);
   }
   if(price==="under100")query=query.lt("price_paise",10000);
   if(price==="100-200")query=query.gte("price_paise",10000).lte("price_paise",20000);
   if(price==="over200")query=query.gt("price_paise",20000);
   if(sort==="low")query=query.order("price_paise",{ascending:true});
   else if(sort==="high")query=query.order("price_paise",{ascending:false});
   else if(sort==="name")query=query.order("name",{ascending:true});
   else query=query.order("created_at",{ascending:false});
   const from=page*pageSize;
   const {data,error,count}=await query.range(from,from+pageSize-1);
   if(error)throw error;
   total=count||0;
   let activePromotions=[];
   const promoResult=await db.from("promotions").select("product_id,category_id,starts_at,ends_at").eq("is_active",true);
   if(!promoResult.error)activePromotions=(promoResult.data||[]).filter(x=>(!x.starts_at||new Date(x.starts_at)<=new Date())&&(!x.ends_at||new Date(x.ends_at)>new Date()));
   const mapped=(data||[]).map(p=>({id:p.id,name:p.name,category:p.category?.name||"Uncategorised",price:Number(p.price_paise)/100,unit:p.unit,stock:p.stock_quantity,description:p.description||"",image:p.image_url||"",hasOffer:activePromotions.some(x=>(!x.product_id&&!x.category_id)||x.product_id===p.id||x.category_id===p.category_id)}));
   window.GreenCartSetProducts(mapped);
   if(countLabel)countLabel.textContent=total+" products found";
   updatePager();
  }catch(error){
   console.error("GreenCart product search:",error.message||error);
   if(countLabel)countLabel.textContent="Could not load products. Please try again.";
  }finally{busy=false;}
 }
 function updatePager(){
  if(!pager)return;const pages=Math.max(1,Math.ceil(total/pageSize));
  const label=document.getElementById("productPageLabel"),prev=document.getElementById("productPrev"),next=document.getElementById("productNext");
  label.textContent=total?("Page "+(page+1)+" of "+pages):"No results";
  prev.disabled=page===0;next.disabled=page+1>=pages;pager.style.display=total>pageSize?"flex":"none";
 }
 function schedule(){clearTimeout(debounce);debounce=setTimeout(()=>search(true),280);}
 searchInput?.addEventListener("input",schedule);
 categorySelect?.addEventListener("change",()=>search(true));
 priceSelect?.addEventListener("change",()=>search(true));
 sortSelect?.addEventListener("change",()=>search(true));
 document.addEventListener("click",e=>{
  if(e.target.closest("[data-filter],[data-category]"))setTimeout(()=>search(true),0);
  if(e.target.id==="productPrev"&&page>0){page--;search(false);}
  if(e.target.id==="productNext"&&(page+1)*pageSize<total){page++;search(false);}
 });
 window.GreenCartProductCatalogue={reload:()=>search(true),search};
 search(true);
})();
